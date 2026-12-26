// Package motor é a parte do Autonomia que roda no computador: guarda os dados, cuida dos e-mails e abre a janela.
package motor

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

const Versao = "1.0.0"

// O pedaço dos dados que o motor precisa entender. O resto é da tela.
type dados struct {
	Regras      []Regra      `json:"regras"`
	Programados []Programado `json:"programados"`
	Ausencia    Ausencia     `json:"ausencia"`
}

type estado struct {
	Validade uint32               `json:"validade"`
	Ultimo   uint32               `json:"ultimo"`
	Mandados map[string]string    `json:"mandados"` // programado -> última vez
	Resposta map[string]time.Time `json:"resposta"` // quem já recebeu resposta automática
	Conta    string               `json:"conta"`
}

type Servidor struct {
	chave, porta, pasta string
	mu                  sync.Mutex
	arq                 sync.Mutex
	telas               map[chan []byte]bool
	vazio               time.Time
	conta               *Conta
	est                 estado
	erroMail            string
	acorda              chan bool
	agora               func() time.Time
	cofre               cofre
}

func Pasta() (string, error) {
	if p := os.Getenv("AUTONOMIA_PASTA"); p != "" {
		return p, os.MkdirAll(p, 0o700)
	}
	c, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	p := filepath.Join(c, "Autonomia")
	return p, os.MkdirAll(p, 0o700)
}

func Novo() (*Servidor, error) {
	p, err := Pasta()
	if err != nil {
		return nil, err
	}
	b := make([]byte, 24)
	if _, err := rand.Read(b); err != nil {
		return nil, err
	}
	s := &Servidor{chave: hex.EncodeToString(b), pasta: p, telas: map[chan []byte]bool{}, vazio: time.Now().Add(5 * time.Minute), acorda: make(chan bool, 1), agora: time.Now, cofre: cofre{pasta: p}}
	s.leJSON("estado.json", &s.est)
	if s.est.Mandados == nil {
		s.est.Mandados = map[string]string{}
	}
	if s.est.Resposta == nil {
		s.est.Resposta = map[string]time.Time{}
	}
	c := Conta{}
	if s.leJSON("conta.json", &c) == nil && c.Email != "" {
		if c.senha, err = s.cofre.abre(c.Email); err != nil || c.senha == "" {
			s.erroMail = "Não consegui abrir a senha do e-mail. Cadastre a conta de novo."
		} else {
			s.conta = &c
		}
	}
	return s, nil
}

// Grava primeiro em outro arquivo: se faltar luz no meio, o antigo continua inteiro.
func (s *Servidor) grava(n string, b []byte) error {
	s.arq.Lock()
	defer s.arq.Unlock()
	p := filepath.Join(s.pasta, n)
	f, err := os.OpenFile(p+".novo", os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	_, err = f.Write(b)
	if e := f.Sync(); err == nil {
		err = e
	}
	if e := f.Close(); err == nil {
		err = e
	}
	if err != nil {
		return err
	}
	if v, e := os.ReadFile(p); e == nil && json.Valid(v) {
		os.WriteFile(p+".antes", v, 0o600)
	}
	return os.Rename(p+".novo", p)
}
func (s *Servidor) gravaJSON(n string, v any) error {
	b, err := json.Marshal(v)
	if err != nil {
		return err
	}
	return s.grava(n, b)
}
func (s *Servidor) le(n string) []byte {
	s.arq.Lock()
	defer s.arq.Unlock()
	p := filepath.Join(s.pasta, n)
	for _, x := range []string{p, p + ".antes"} {
		if b, err := os.ReadFile(x); err == nil && json.Valid(b) {
			return b
		}
	}
	return nil
}
func (s *Servidor) leJSON(n string, v any) error {
	b := s.le(n)
	if b == nil {
		return os.ErrNotExist
	}
	return json.Unmarshal(b, v)
}

func (s *Servidor) emite(v any) {
	b, _ := json.Marshal(v)
	s.mu.Lock()
	defer s.mu.Unlock()
	for c := range s.telas {
		select {
		case c <- b:
		default:
		}
	}
}
func (s *Servidor) pegaConta() *Conta { s.mu.Lock(); defer s.mu.Unlock(); return s.conta }

// Abre liga o servidor só para este computador e devolve o endereço com a chave.
func (s *Servidor) Abre(telas fs.FS) (string, http.Handler, net.Listener, error) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return "", nil, nil, err
	}
	s.porta = l.Addr().String()
	go s.trabalha()
	return "http://" + s.porta + "/?k=" + s.chave, s.rotas(telas), l, nil
}

func erro(w http.ResponseWriter, err error) {
	m := err.Error()
	r := []rune(m)
	http.Error(w, strings.ToUpper(string(r[0]))+string(r[1:])+".", 400)
}

func (s *Servidor) rotas(telas fs.FS) http.Handler {
	m := http.NewServeMux()
	m.Handle("GET /", http.FileServerFS(telas))
	js := func(w http.ResponseWriter, v any) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(v)
	}
	corpo := func(w http.ResponseWriter, r *http.Request, v any) bool {
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 5<<20)).Decode(v); err != nil {
			http.Error(w, "Pedido inválido.", 400)
			return false
		}
		return true
	}
	com := func(f func(w http.ResponseWriter, r *http.Request, c *Conta)) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			c := s.pegaConta()
			if c == nil {
				http.Error(w, "Cadastre a conta de e-mail primeiro.", 409)
				return
			}
			f(w, r, c)
		}
	}
	m.HandleFunc("GET /api/eventos", s.eventos)
	m.HandleFunc("GET /api/dados", func(w http.ResponseWriter, _ *http.Request) {
		b := s.le("dados.json")
		if b == nil {
			b = []byte("null")
		}
		w.Header().Set("Content-Type", "application/json")
		w.Write(b)
	})
	m.HandleFunc("PUT /api/dados", func(w http.ResponseWriter, r *http.Request) {
		b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 30<<20))
		if err != nil || !json.Valid(b) || s.grava("dados.json", b) != nil {
			http.Error(w, "Não consegui guardar neste computador.", 500)
			return
		}
		s.chama()
	})
	m.HandleFunc("GET /api/situacao", func(w http.ResponseWriter, _ *http.Request) {
		s.mu.Lock()
		defer s.mu.Unlock()
		e := ""
		if s.conta != nil {
			e = s.conta.Email
		}
		js(w, map[string]any{"email": e, "erro": s.erroMail, "versao": Versao, "junto": abreJunto(nil), "voz": temVoz()})
	})
	m.HandleFunc("POST /api/junto", func(w http.ResponseWriter, r *http.Request) {
		var v struct{ Liga bool }
		if corpo(w, r, &v) {
			js(w, abreJunto(&v.Liga))
		}
	})
	m.HandleFunc("POST /api/voz", func(w http.ResponseWriter, r *http.Request) {
		var v struct {
			Texto string
			Vel   float64
			Para  bool
		}
		if corpo(w, r, &v) {
			fala(v.Texto, v.Vel, v.Para)
		}
	})
	m.HandleFunc("POST /api/conta", func(w http.ResponseWriter, r *http.Request) {
		var v struct {
			Conta
			Senha string `json:"senha"`
		}
		if !corpo(w, r, &v) {
			return
		}
		c := v.Conta
		c.senha = strings.TrimSpace(v.Senha)
		if strings.Contains(c.Email, "@gmail.") || len(strings.ReplaceAll(c.senha, " ", "")) == 16 && strings.Count(c.senha, " ") == 3 {
			c.senha = strings.ReplaceAll(c.senha, " ", "") // a senha de app aparece com espaços
		}
		if err := c.Testa(); err != nil {
			erro(w, err)
			return
		}
		if err := s.cofre.guarda(c.Email, c.senha); err != nil {
			erro(w, errors.New("não consegui guardar a senha com segurança neste computador"))
			return
		}
		if err := s.gravaJSON("conta.json", c); err != nil {
			erro(w, errors.New("não consegui guardar a conta"))
			return
		}
		s.mu.Lock()
		s.conta, s.erroMail = &c, ""
		if s.est.Conta != c.Email {
			s.est.Conta, s.est.Validade, s.est.Ultimo, s.est.Resposta = c.Email, 0, 0, map[string]time.Time{}
		}
		s.mu.Unlock()
		s.chama()
		js(w, map[string]string{"email": c.Email})
	})
	m.HandleFunc("DELETE /api/conta", func(w http.ResponseWriter, _ *http.Request) {
		s.mu.Lock()
		c := s.conta
		s.conta, s.erroMail, s.est.Ultimo, s.est.Validade = nil, "", 0, 0
		s.mu.Unlock()
		if c != nil {
			s.cofre.apaga(c.Email)
		}
		os.Remove(filepath.Join(s.pasta, "conta.json"))
		os.Remove(filepath.Join(s.pasta, "conta.json.antes"))
	})
	m.HandleFunc("GET /api/cartas", com(func(w http.ResponseWriter, _ *http.Request, c *Conta) {
		l, err := c.Lista(40)
		if err != nil {
			erro(w, err)
			return
		}
		js(w, l)
	}))
	m.HandleFunc("POST /api/ler", com(func(w http.ResponseWriter, r *http.Request, c *Conta) {
		var v struct{ Uid uint32 }
		if corpo(w, r, &v) {
			k, err := c.Ler(v.Uid, true)
			if err != nil {
				erro(w, err)
				return
			}
			js(w, k)
		}
	}))
	m.HandleFunc("POST /api/mexe", com(func(w http.ResponseWriter, r *http.Request, c *Conta) {
		var v struct {
			Uid uint32
			Faz string
		}
		if corpo(w, r, &v) {
			if err := c.Mexe(v.Uid, v.Faz); err != nil {
				erro(w, err)
			}
		}
	}))
	m.HandleFunc("POST /api/envia", com(func(w http.ResponseWriter, r *http.Request, c *Conta) {
		var v Envio
		if corpo(w, r, &v) {
			if err := c.Envia(v); err != nil {
				erro(w, err)
			}
		}
	}))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// outro site aberto no navegador não pode mandar pedidos para cá
		if r.Host != s.porta || (r.Header.Get("Origin") != "" && r.Header.Get("Origin") != "http://"+s.porta) {
			http.Error(w, "Não permitido.", 403)
			return
		}
		h := w.Header()
		h.Set("Cache-Control", "no-store")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
		if strings.HasPrefix(r.URL.Path, "/api/") {
			k := r.Header.Get("X-Chave")
			if r.URL.Path == "/api/eventos" {
				k = r.URL.Query().Get("k")
			}
			if subtle.ConstantTimeCompare([]byte(k), []byte(s.chave)) != 1 {
				http.Error(w, "Não permitido.", 403)
				return
			}
		}
		m.ServeHTTP(w, r)
	})
}

func (s *Servidor) eventos(w http.ResponseWriter, r *http.Request) {
	f, ok := w.(http.Flusher)
	if !ok {
		return
	}
	c := make(chan []byte, 64)
	s.mu.Lock()
	s.telas[c] = true
	s.mu.Unlock()
	defer func() {
		s.mu.Lock()
		delete(s.telas, c)
		s.vazio = time.Now().Add(12 * time.Second)
		s.mu.Unlock()
	}()
	w.Header().Set("Content-Type", "text/event-stream")
	io.WriteString(w, ": oi\n\n")
	f.Flush()
	// o relógio da agenda vem daqui, porque o navegador atrasa janelas escondidas
	t := time.NewTicker(10 * time.Second)
	defer t.Stop()
	for {
		select {
		case b := <-c:
			w.Write(append(append([]byte("data: "), b...), "\n\n"...))
		case <-t.C:
			io.WriteString(w, "data: {\"t\":\"relogio\"}\n\n")
		case <-r.Context().Done():
			return
		}
		f.Flush()
	}
}

// Espera volta quando a janela fecha.
func (s *Servidor) Espera() {
	for {
		time.Sleep(time.Second)
		s.mu.Lock()
		fim := len(s.telas) == 0 && time.Now().After(s.vazio)
		s.mu.Unlock()
		if fim {
			return
		}
	}
}

func (s *Servidor) chama() {
	select {
	case s.acorda <- true:
	default:
	}
}

// trabalha cuida dos e-mails enquanto o programa está aberto.
func (s *Servidor) trabalha() {
	erros := 0
	for {
		espera := 60 * time.Second
		if s.pegaConta() != nil {
			if err := s.rodada(); err != nil {
				if erros++; erros == 3 {
					s.avisaErro(explica(err).Error())
				}
				espera = time.Duration(min(erros, 10)) * time.Minute
			} else if erros > 0 {
				erros = 0
				s.avisaErro("")
			}
		}
		select {
		case <-s.acorda:
			time.Sleep(2 * time.Second) // junta várias mudanças seguidas
		case <-time.After(espera):
		}
	}
}
func (s *Servidor) avisaErro(m string) {
	s.mu.Lock()
	s.erroMail = m
	s.mu.Unlock()
	s.emite(map[string]string{"t": "erromail", "m": m})
}

const maxAuto = 40 // respostas automáticas por dia

func (s *Servidor) rodada() error {
	c := s.pegaConta()
	if c == nil {
		return nil
	}
	var d dados
	s.leJSON("dados.json", &d)
	agora := s.agora()
	s.mu.Lock()
	val, ult := s.est.Validade, s.est.Ultimo
	for k, t := range s.est.Resposta {
		if agora.Sub(t) > 24*time.Hour {
			delete(s.est.Resposta, k)
		}
	}
	s.mu.Unlock()
	for _, p := range d.Programados {
		s.mu.Lock()
		foi := s.est.Mandados[p.Id]
		s.mu.Unlock()
		v, manda, perdeu := p.deve(agora, foi)
		if !manda && !perdeu {
			continue
		}
		// marca antes de mandar: se der problema no meio, não corre o risco de mandar duas vezes
		s.mu.Lock()
		s.est.Mandados[p.Id] = v.Format(forma)
		s.mu.Unlock()
		s.guardaEstado()
		if perdeu {
			s.emite(map[string]any{"t": "perdeu", "id": p.Id, "assunto": p.Assunto, "para": p.Para})
			continue
		}
		if err := c.Envia(Envio{Para: p.Para, Assunto: p.Assunto, Texto: p.Texto}); err != nil {
			s.emite(map[string]any{"t": "naofoi", "id": p.Id, "assunto": p.Assunto, "para": p.Para, "m": err.Error()})
			continue
		}
		s.emite(map[string]any{"t": "programado", "id": p.Id, "assunto": p.Assunto, "para": p.Para})
	}
	l, val2, ult2, err := c.novos(val, ult)
	if err != nil {
		return err
	}
	s.mu.Lock()
	s.est.Validade, s.est.Ultimo = val2, ult2
	s.mu.Unlock()
	s.guardaEstado() // também antes das regras, pelo mesmo motivo
	for _, m := range l {
		if strings.EqualFold(m.Email, c.Email) {
			continue
		}
		fez := []string{}
		responde := func(quem, texto string) {
			k := quem + "|" + strings.ToLower(m.Email)
			s.mu.Lock()
			_, ja := s.est.Resposta[k]
			ok := !m.auto && !ja && m.Email != "" && len(s.est.Resposta) < maxAuto
			if ok {
				s.est.Resposta[k] = agora
			}
			s.mu.Unlock()
			if ok {
				s.guardaEstado()
				if c.Envia(Envio{Uid: m.Uid, Texto: strings.ReplaceAll(texto, "{nome}", primeiro(m.De)), auto: true}) == nil {
					fez = append(fez, "respondi")
				}
			}
		}
		avisa, respondeu := true, false
		for _, r := range d.Regras {
			if !r.serve(m) {
				continue
			}
			switch r.Faz {
			case "responder":
				if strings.TrimSpace(r.Texto) != "" && !respondeu {
					responde(r.Id, r.Texto)
					respondeu = true
				}
			case "encaminhar":
				if k, err := c.Ler(m.Uid, false); err == nil && !strings.EqualFold(r.Para, m.Email) && !m.auto {
					if c.Envia(Envio{Para: r.Para, Assunto: "Enc: " + m.Assunto, Texto: "De: " + m.De + " <" + m.Email + ">\nAssunto: " + m.Assunto + "\n\n" + k.Texto, auto: true}) == nil {
						fez = append(fez, "encaminhei")
					}
				}
			case "arquivar":
				if c.Mexe(m.Uid, "arquivar") == nil {
					fez = append(fez, "arquivei")
				}
				avisa = false
			case "lido":
				if c.Mexe(m.Uid, "lido") == nil {
					fez = append(fez, "marquei como lido")
				}
				avisa = false
			}
		}
		if d.Ausencia.vale(agora) && !respondeu {
			responde("ausencia", d.Ausencia.Texto)
		}
		s.emite(map[string]any{"t": "novo", "carta": m, "fez": fez, "avisa": avisa})
	}
	return nil
}

func primeiro(n string) string {
	if strings.Contains(n, "@") {
		return ""
	}
	if f := strings.Fields(n); len(f) > 0 {
		return strings.Trim(f[0], `"',`)
	}
	return ""
}
func (s *Servidor) guardaEstado() {
	s.mu.Lock()
	b, _ := json.Marshal(s.est)
	s.mu.Unlock()
	s.grava("estado.json", b)
}

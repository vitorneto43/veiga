package motor

import (
	"bufio"
	"bytes"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"crypto/x509/pkix"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"math/big"
	"net"
	"net/http"
	"net/mail"
	"os"
	"strings"
	"sync"
	"testing"
	"testing/fstest"
	"time"

	"github.com/emersion/go-imap/v2"
	"github.com/emersion/go-imap/v2/imapserver"
	"github.com/emersion/go-imap/v2/imapserver/imapmemserver"
)

func certificado(t *testing.T) (tls.Certificate, *x509.CertPool) {
	k, _ := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	m := &x509.Certificate{SerialNumber: big.NewInt(1), Subject: pkix.Name{CommonName: "x"}, IPAddresses: []net.IP{net.IPv4(127, 0, 0, 1)}, NotBefore: time.Now().Add(-time.Hour), NotAfter: time.Now().Add(time.Hour), IsCA: true, BasicConstraintsValid: true}
	d, err := x509.CreateCertificate(rand.Reader, m, m, &k.PublicKey, k)
	if err != nil {
		t.Fatal(err)
	}
	c, _ := x509.ParseCertificate(d)
	p := x509.NewCertPool()
	p.AddCert(c)
	return tls.Certificate{Certificate: [][]byte{d}, PrivateKey: k}, p
}

type caixa struct {
	mu  sync.Mutex
	msg []string
	pra []string
}

func (c *caixa) n() int { c.mu.Lock(); defer c.mu.Unlock(); return len(c.msg) }

func smtpFalso(l net.Listener, c *caixa) {
	for {
		k, err := l.Accept()
		if err != nil {
			return
		}
		go func() {
			defer k.Close()
			r := bufio.NewReader(k)
			fmt.Fprint(k, "220 oi\r\n")
			para := ""
			for {
				s, err := r.ReadString('\n')
				if err != nil {
					return
				}
				u := strings.ToUpper(s)
				switch {
				case strings.HasPrefix(u, "EHLO"):
					fmt.Fprint(k, "250-oi\r\n250 AUTH PLAIN\r\n")
				case strings.HasPrefix(u, "AUTH"):
					b, _ := base64.StdEncoding.DecodeString(strings.TrimSpace(s[11:]))
					if string(b) != "\x00eu@casa.com\x00segredo" {
						fmt.Fprint(k, "535 5.7.8 nao\r\n")
						continue
					}
					fmt.Fprint(k, "235 ok\r\n")
				case strings.HasPrefix(u, "RCPT"):
					para += strings.TrimSpace(s[8:])
					fmt.Fprint(k, "250 ok\r\n")
				case strings.HasPrefix(u, "DATA"):
					fmt.Fprint(k, "354 vai\r\n")
					m := ""
					for {
						x, _ := r.ReadString('\n')
						if x == ".\r\n" {
							break
						}
						m += x
					}
					c.mu.Lock()
					c.msg, c.pra = append(c.msg, m), append(c.pra, para)
					c.mu.Unlock()
					para = ""
					fmt.Fprint(k, "250 ok\r\n")
				case strings.HasPrefix(u, "QUIT"):
					fmt.Fprint(k, "221 tchau\r\n")
					return
				default:
					fmt.Fprint(k, "250 ok\r\n")
				}
			}
		}()
	}
}

type lit struct{ *bytes.Reader }

func (l lit) Size() int64 { return l.Reader.Size() }

func casa(t *testing.T) (*Conta, *imapmemserver.User, *caixa) {
	crt, pool := certificado(t)
	cfg := &tls.Config{Certificates: []tls.Certificate{crt}}
	mem := imapmemserver.New()
	u := imapmemserver.NewUser("eu@casa.com", "segredo")
	u.Create("INBOX", nil)
	u.Create("Lixeira", nil)
	mem.AddUser(u)
	srv := imapserver.New(&imapserver.Options{NewSession: func(*imapserver.Conn) (imapserver.Session, *imapserver.GreetingData, error) {
		return mem.NewSession(), nil, nil
	}, Caps: imap.CapSet{imap.CapIMAP4rev1: {}, imap.CapIMAP4rev2: {}}, InsecureAuth: true})
	l1, err := tls.Listen("tcp", "127.0.0.1:0", cfg)
	if err != nil {
		t.Fatal(err)
	}
	l2, _ := tls.Listen("tcp", "127.0.0.1:0", cfg)
	c := &caixa{}
	go srv.Serve(l1)
	go smtpFalso(l2, c)
	t.Cleanup(func() { srv.Close(); l2.Close(); tlsProva = nil })
	tlsProva = &tls.Config{RootCAs: pool, ServerName: "127.0.0.1"}
	return &Conta{Email: "eu@casa.com", Login: "eu@casa.com", Nome: "João Ação", Imap: l1.Addr().String(), Smtp: l2.Addr().String(), senha: "segredo"}, u, c
}

func chega(t *testing.T, u *imapmemserver.User, m string) {
	b := []byte(strings.ReplaceAll(m, "\n", "\r\n"))
	if _, err := u.Append("INBOX", lit{bytes.NewReader(b)}, &imap.AppendOptions{Time: time.Now()}); err != nil {
		t.Fatal(err)
	}
}

const simplesM = "From: =?UTF-8?Q?Ana_J=C3=BAlia?= <ana@loja.com>\nTo: eu@casa.com\nSubject: =?ISO-8859-1?Q?Reuni=E3o_amanh=E3?=\nMessage-ID: <1@loja.com>\nDate: Fri, 25 Dec 2026 10:00:00 -0300\nContent-Type: text/plain; charset=iso-8859-1\nContent-Transfer-Encoding: quoted-printable\n\nOl=E1, tudo bem?\nPodemos falar =E0s 15h?\n"

func TestCorreio(t *testing.T) {
	c, u, cx := casa(t)
	if err := c.Testa(); err != nil {
		t.Fatal(err)
	}
	ruim := *c
	ruim.senha = "errada"
	if err := ruim.Testa(); err == nil || !strings.Contains(err.Error(), "senha de app") {
		t.Fatal(err)
	}
	if l, err := c.Lista(10); err != nil || len(l) != 0 {
		t.Fatal(l, err)
	}
	chega(t, u, simplesM)
	chega(t, u, "From: x@y.com\nTo: eu@casa.com\nSubject: html\nMIME-Version: 1.0\nContent-Type: multipart/mixed; boundary=B\n\n--B\nContent-Type: text/html; charset=utf-8\n\n<html><head><style>p{}</style></head><body><p>Bom&nbsp;dia, <b>João</b></p><p>Segue &amp; tchau</p><script>mau()</script></body></html>\n--B\nContent-Type: application/pdf; name=nota.pdf\nContent-Disposition: attachment; filename=nota.pdf\nContent-Transfer-Encoding: base64\n\nAAAA\n--B--\n")
	l, err := c.Lista(10)
	if err != nil || len(l) != 2 || l[1].De != "Ana Júlia" || l[1].Assunto != "Reunião amanhã" || l[1].Lido {
		t.Fatalf("%+v %v", l, err)
	}
	k, err := c.Ler(l[1].Uid, true)
	if err != nil || k.Texto != "Olá, tudo bem?\nPodemos falar às 15h?" {
		t.Fatalf("%q %v", k.Texto, err)
	}
	h, err := c.Ler(l[0].Uid, false)
	if err != nil || h.Texto != "Bom dia, João\nSegue & tchau" && !strings.HasPrefix(h.Texto, "Bom dia, João") || strings.Contains(h.Texto, "mau") || len(h.Anexos) != 1 || h.Anexos[0] != "nota.pdf" {
		t.Fatalf("%q %v %v", h.Texto, h.Anexos, err)
	}
	if err := c.Envia(Envio{Uid: l[1].Uid, Texto: "Combinado, às 15h.\n.ponto no começo"}); err != nil {
		t.Fatal(err)
	}
	m, err := mail.ReadMessage(strings.NewReader(cx.msg[0]))
	if err != nil {
		t.Fatal(err)
	}
	if m.Header.Get("In-Reply-To") != "<1@loja.com>" || !strings.Contains(cx.pra[0], "ana@loja.com") || m.Header.Get("Auto-Submitted") != "" {
		t.Fatal(m.Header, cx.pra)
	}
	if s, _ := mimeDecoder.DecodeHeader(m.Header.Get("Subject")); s != "Re: Reunião amanhã" {
		t.Fatal(s)
	}
	if err := c.Envia(Envio{Para: "a@b.com\r\nBcc: z@z.com", Assunto: "a\r\nBcc: q@q.com", Texto: "x"}); err == nil && strings.Contains(cx.msg[len(cx.msg)-1], "\nBcc:") {
		t.Fatal("cabeçalho injetado")
	}
	if err := c.Envia(Envio{Para: "torto", Texto: "x"}); err == nil {
		t.Fatal("aceitou endereço torto")
	}
	if err := c.Mexe(l[0].Uid, "apagar"); err != nil {
		t.Fatal(err)
	}
	if err := c.Mexe(l[1].Uid, "arquivar"); err != nil {
		t.Fatal(err)
	}
	if l, _ := c.Lista(10); len(l) != 0 {
		t.Fatal(l)
	}
	if err := (&Conta{Email: "a@hotmail.com"}).completa(); err != ErrMicrosoft {
		t.Fatal(err)
	}
}

func servidor(t *testing.T, c *Conta) *Servidor {
	t.Setenv("AUTONOMIA_PASTA", t.TempDir())
	s, err := Novo()
	if err != nil {
		t.Fatal(err)
	}
	s.conta = c
	return s
}

func TestAutomatico(t *testing.T) {
	c, u, cx := casa(t)
	s := servidor(t, c)
	chega(t, u, simplesM) // já estava lá antes de ligar: não pode receber resposta
	d := dados{Regras: []Regra{{Id: "r1", Ativa: true, Assunto: "reuniao", Faz: "responder", Texto: "Oi, {nome}! Recebi."}, {Id: "r2", Ativa: true, De: "promo", Faz: "arquivar"}, {Id: "r3", Ativa: false, De: "ana", Faz: "arquivar"}}}
	s.gravaJSON("dados.json", d)
	roda := func() {
		t.Helper()
		if err := s.rodada(); err != nil {
			t.Fatal(err)
		}
	}
	roda()
	if cx.n() != 0 {
		t.Fatal("respondeu e-mail antigo")
	}
	chega(t, u, simplesM)
	roda()
	if cx.n() != 1 || !strings.Contains(cx.msg[0], "Oi, Ana! Recebi.") || !strings.Contains(cx.msg[0], "Auto-Submitted: auto-replied") {
		t.Fatal(cx.msg)
	}
	roda()
	chega(t, u, simplesM) // mesma pessoa no mesmo dia: não repete
	roda()
	if cx.n() != 1 {
		t.Fatal("respondeu duas vezes")
	}
	for _, x := range []string{"Auto-Submitted: auto-replied\n", "List-Unsubscribe: <http://x>\n", "Precedence: bulk\n"} {
		chega(t, u, x+strings.ReplaceAll(simplesM, "ana@", fmt.Sprint("a", len(x), "@")))
	}
	chega(t, u, strings.ReplaceAll(simplesM, "ana@", "no-reply@"))
	chega(t, u, strings.ReplaceAll(simplesM, "ana@loja.com", "eu@casa.com"))
	roda()
	if cx.n() != 1 {
		t.Fatal("respondeu robô", cx.pra)
	}
	chega(t, u, "From: Promo <promo@loja.com>\nTo: eu@casa.com\nSubject: Oferta\n\noi\n")
	roda()
	if l, _ := c.Lista(50); len(l) == 0 || l[0].Assunto == "Oferta" {
		t.Fatal("não arquivou", l)
	}
	d.Ausencia = Ausencia{Ativa: true, Texto: "Estou fora."}
	s.gravaJSON("dados.json", d)
	chega(t, u, strings.ReplaceAll(strings.ReplaceAll(simplesM, "ana@", "beto@"), "=?ISO-8859-1?Q?Reuni=E3o_amanh=E3?=", "Outra coisa"))
	roda()
	if cx.n() != 2 || !strings.Contains(cx.msg[1], "Estou fora.") {
		t.Fatal(cx.msg)
	}
	// programado: manda uma vez só, mesmo reabrindo o programa
	ag := time.Date(2026, 12, 28, 9, 0, 0, 0, time.Local)
	s.agora = func() time.Time { return ag }
	d.Ausencia.Ativa = false
	d.Programados = []Programado{{Id: "p", Ativa: true, Para: "chefe@x.com", Assunto: "Relatório", Texto: "Segue.", Quando: "2026-12-28T10:00", Repete: "util"}}
	s.gravaJSON("dados.json", d)
	roda()
	if cx.n() != 2 {
		t.Fatal("cedo demais")
	}
	ag = ag.Add(time.Hour)
	roda()
	roda()
	if cx.n() != 3 {
		t.Fatal(cx.n())
	}
	s2, _ := Novo()
	s2.conta, s2.agora = c, s.agora
	if err := s2.rodada(); err != nil || cx.n() != 3 {
		t.Fatal("mandou de novo ao reabrir", err)
	}
	ag = ag.AddDate(0, 0, 1)
	if err := s2.rodada(); err != nil || cx.n() != 4 {
		t.Fatal("não repetiu no dia seguinte", err, cx.n())
	}
}

func TestVez(t *testing.T) {
	h := func(s string) time.Time { x, _ := time.ParseInLocation(forma, s, time.Local); return x }
	for _, x := range []struct{ q, rep, ag, vez string }{
		{"2026-01-31T08:00", "mes", "2026-02-28T09:00", "2026-02-28T08:00"}, {"2026-01-31T08:00", "mes", "2026-04-01T09:00", "2026-03-31T08:00"},
		{"2026-12-25T08:00", "util", "2026-12-26T09:00", "2026-12-25T08:00"}, {"2026-12-25T08:00", "util", "2026-12-28T09:00", "2026-12-28T08:00"},
		{"2026-12-26T08:00", "util", "2026-12-26T09:00", ""}, {"2026-12-01T08:00", "semana", "2026-12-16T09:00", "2026-12-15T08:00"}, {"2026-12-01T08:00", "", "2026-12-16T09:00", "2026-12-01T08:00"}, {"2026-12-20T08:00", "dia", "2026-12-19T09:00", ""},
	} {
		v := Programado{Ativa: true, Quando: x.q, Repete: x.rep}.vez(h(x.ag))
		g := ""
		if !v.IsZero() {
			g = v.Format(forma)
		}
		if g != x.vez {
			t.Errorf("%+v deu %s", x, g)
		}
	}
	p := Programado{Ativa: true, Quando: "2026-12-01T08:00"}
	if _, m, f := p.deve(h("2026-12-02T09:00"), ""); m || !f {
		t.Error("atrasado de ontem devia perguntar")
	}
}

func TestPorta(t *testing.T) {
	s := servidor(t, nil)
	u, h, l, err := s.Abre(fstest.MapFS{"index.html": {Data: []byte("oi")}})
	if err != nil {
		t.Fatal(err)
	}
	go http.Serve(l, h)
	base := strings.Split(u, "/?k=")
	pede := func(m, p, b string, cab map[string]string) (int, string) {
		q, _ := http.NewRequest(m, base[0]+p, strings.NewReader(b))
		for k, v := range cab {
			q.Header.Set(k, v)
		}
		r, err := http.DefaultClient.Do(q)
		if err != nil {
			t.Fatal(err)
		}
		defer r.Body.Close()
		x, _ := io.ReadAll(r.Body)
		return r.StatusCode, string(x)
	}
	ch := map[string]string{"X-Chave": base[1]}
	if c, _ := pede("GET", "/api/dados", "", nil); c != 403 {
		t.Fatal("sem chave entrou")
	}
	if c, _ := pede("GET", "/api/dados", "", map[string]string{"X-Chave": base[1], "Origin": "http://mau.com"}); c != 403 {
		t.Fatal("outro site entrou")
	}
	if c, _ := pede("PUT", "/api/dados", `{"a":"é"}`, ch); c != 200 {
		t.Fatal(c)
	}
	pede("PUT", "/api/dados", `{"a":2}`, ch)
	if _, b := pede("GET", "/api/dados", "", ch); b != `{"a":2}` {
		t.Fatal(b)
	}
	os.WriteFile(s.pasta+"/dados.json", []byte(`{"a":`), 0o600) // arquivo estragado: volta para o de antes
	if _, b := pede("GET", "/api/dados", "", ch); b != `{"a":"é"}` {
		t.Fatal(b)
	}
	if c, _ := pede("GET", "/api/cartas", "", ch); c != 409 {
		t.Fatal(c)
	}
	_, b := pede("GET", "/api/situacao", "", ch)
	if !json.Valid([]byte(b)) || strings.Contains(b, "senha") {
		t.Fatal(b)
	}
	if err := s.cofre.guarda("a@b.com", "sê gredo\"1"); err != nil {
		t.Skip("cofre indisponível aqui:", err)
	}
	if x, err := s.cofre.abre("a@b.com"); x != "sê gredo\"1" {
		t.Fatal(x, err)
	}
	s.cofre.apaga("a@b.com")
	if x, _ := s.cofre.abre("a@b.com"); x != "" {
		t.Fatal("não apagou")
	}
}

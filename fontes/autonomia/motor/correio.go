package motor

import (
	"bytes"
	"crypto/tls"
	"errors"
	"fmt"
	"html"
	"io"
	"net"
	"net/mail"
	"net/smtp"
	"regexp"
	"sort"
	"strings"
	"time"

	"github.com/emersion/go-imap/v2"
	"github.com/emersion/go-imap/v2/imapclient"
	"github.com/emersion/go-message"
	_ "github.com/emersion/go-message/charset"
	gomail "github.com/emersion/go-message/mail"
)

// Conta é a caixa de e-mail da pessoa. A senha não vai para a tela nem para o arquivo de dados.
type Conta struct {
	Email string `json:"email"`
	Nome  string `json:"nome"`
	Imap  string `json:"imap"` // servidor:porta
	Smtp  string `json:"smtp"`
	Login string `json:"login"`
	senha string
}

// Servidores conhecidos, para a pessoa só digitar o e-mail e a senha.
var conhecidos = map[string][2]string{
	"gmail.com": {"imap.gmail.com:993", "smtp.gmail.com:465"}, "googlemail.com": {"imap.gmail.com:993", "smtp.gmail.com:465"},
	"yahoo.com": {"imap.mail.yahoo.com:993", "smtp.mail.yahoo.com:465"}, "yahoo.com.br": {"imap.mail.yahoo.com:993", "smtp.mail.yahoo.com:465"}, "ymail.com": {"imap.mail.yahoo.com:993", "smtp.mail.yahoo.com:465"},
	"icloud.com": {"imap.mail.me.com:993", "smtp.mail.me.com:587"}, "me.com": {"imap.mail.me.com:993", "smtp.mail.me.com:587"}, "mac.com": {"imap.mail.me.com:993", "smtp.mail.me.com:587"},
	"uol.com.br": {"imap.uol.com.br:993", "smtps.uol.com.br:465"}, "bol.com.br": {"imap.bol.com.br:993", "smtps.bol.com.br:465"},
	"terra.com.br": {"imap.terra.com.br:993", "smtp.terra.com.br:465"}, "ig.com.br": {"imap.ig.com.br:993", "smtp.ig.com.br:465"},
}
var reMicrosoft = regexp.MustCompile(`@(outlook|hotmail|live|msn)\.`)

var ErrMicrosoft = errors.New("o Outlook e o Hotmail não deixam mais programas como este entrar com senha. Use uma conta do Gmail, ou peça para encaminhar os e-mails do Outlook para ela")

// Completa os servidores a partir do endereço. Empresas costumam usar imap. e smtp. no próprio endereço.
func (c *Conta) completa() error {
	c.Email = strings.TrimSpace(c.Email)
	i := strings.LastIndex(c.Email, "@")
	if _, err := mail.ParseAddress(c.Email); err != nil || i < 1 {
		return errors.New("este endereço de e-mail não está certo")
	}
	if c.Login == "" {
		c.Login = c.Email
	}
	d := strings.ToLower(c.Email[i+1:])
	if c.Imap == "" && reMicrosoft.MatchString(strings.ToLower(c.Email)) {
		return ErrMicrosoft
	}
	s, ok := conhecidos[d]
	if !ok {
		s = [2]string{"imap." + d + ":993", "smtp." + d + ":465"}
	}
	if c.Imap == "" {
		c.Imap = s[0]
	}
	if c.Smtp == "" {
		c.Smtp = s[1]
	}
	if !strings.Contains(c.Imap, ":") {
		c.Imap += ":993"
	}
	if !strings.Contains(c.Smtp, ":") {
		c.Smtp += ":465"
	}
	return nil
}

var tlsProva *tls.Config // só os testes trocam

func cfgTLS(end string) *tls.Config {
	if tlsProva != nil {
		return tlsProva
	}
	h, _, _ := net.SplitHostPort(end)
	return &tls.Config{ServerName: h, MinVersion: tls.VersionTLS12}
}

// explica troca o erro do servidor por uma frase que ajuda.
func explica(err error) error {
	if err == nil {
		return nil
	}
	s := strings.ToLower(err.Error())
	var ne net.Error
	switch {
	case strings.Contains(s, "authenticationfailed") || strings.Contains(s, "invalid credentials") || strings.Contains(s, "535") || strings.Contains(s, "login failed") || strings.Contains(s, "application-specific") || strings.Contains(s, "authentication failed") || strings.Contains(s, "534"):
		return errors.New("o e-mail não aceitou a senha. No Gmail, no Yahoo e no iCloud, use a senha de app, e não a senha normal")
	case strings.Contains(s, "no such host"):
		return errors.New("não achei o servidor de e-mail. Confira o endereço e a internet")
	case errors.As(err, &ne) && ne.Timeout(), strings.Contains(s, "refused"), strings.Contains(s, "unreachable"), strings.Contains(s, "reset"), strings.Contains(s, "eof"):
		return errors.New("o servidor de e-mail não respondeu. Confira a internet e tente de novo")
	case strings.Contains(s, "certificate"):
		return errors.New("a segurança do servidor de e-mail não confere, por isso não entrei")
	}
	return errors.New("o servidor de e-mail recusou: " + err.Error())
}

func (c *Conta) entra() (*imapclient.Client, error) {
	d := &net.Dialer{Timeout: 20 * time.Second}
	k, err := tls.DialWithDialer(d, "tcp", c.Imap, cfgTLS(c.Imap))
	if err != nil {
		return nil, err
	}
	k.SetDeadline(time.Now().Add(90 * time.Second))
	cl := imapclient.New(k, &imapclient.Options{WordDecoder: palavra})
	if err := cl.Login(c.Login, c.senha).Wait(); err != nil {
		cl.Close()
		return nil, err
	}
	return cl, nil
}

var palavra = &mimeDecoder

// Resumo é a linha de um e-mail na lista.
type Resumo struct {
	Uid     uint32 `json:"uid"`
	De      string `json:"de"`
	Email   string `json:"email"`
	Assunto string `json:"assunto"`
	Quando  int64  `json:"quando"`
	Lido    bool   `json:"lido"`
	auto    bool   // lista, robô ou resposta automática: nunca recebe resposta automática
	id      string
}

var semResposta = regexp.MustCompile(`(?i)(no-?reply|nao-?responda|não-?responda|do-?not-?reply|mailer-daemon|postmaster|bounce|notifica)`)
var secCab = &imap.FetchItemBodySection{Specifier: imap.PartSpecifierHeader, HeaderFields: []string{"Auto-Submitted", "List-Id", "List-Unsubscribe", "Precedence", "X-Auto-Response-Suppress"}, Peek: true}

func resumo(m *imapclient.FetchMessageBuffer) Resumo {
	r := Resumo{Uid: uint32(m.UID)}
	for _, f := range m.Flags {
		if f == imap.FlagSeen {
			r.Lido = true
		}
	}
	if e := m.Envelope; e != nil {
		r.Assunto, r.id, r.Quando = strings.TrimSpace(e.Subject), e.MessageID, e.Date.UnixMilli()
		if len(e.From) > 0 {
			r.Email = e.From[0].Addr()
			if r.De = strings.TrimSpace(e.From[0].Name); r.De == "" {
				r.De = r.Email
			}
		}
	}
	if !m.InternalDate.IsZero() {
		r.Quando = m.InternalDate.UnixMilli()
	}
	if b := m.FindBodySection(secCab); len(b) > 0 {
		if h, err := mail.ReadMessage(bytes.NewReader(append(bytes.TrimRight(b, "\r\n"), "\r\n\r\n"...))); err == nil {
			a := strings.ToLower(h.Header.Get("Auto-Submitted"))
			p := strings.ToLower(h.Header.Get("Precedence"))
			r.auto = a != "" && a != "no" || h.Header.Get("List-Id") != "" || h.Header.Get("List-Unsubscribe") != "" || p == "bulk" || p == "list" || p == "junk" || h.Header.Get("X-Auto-Response-Suppress") != ""
		}
	}
	r.auto = r.auto || semResposta.MatchString(r.Email)
	return r
}

var itens = &imap.FetchOptions{UID: true, Flags: true, Envelope: true, InternalDate: true, BodySection: []*imap.FetchItemBodySection{secCab}}

// Lista traz os últimos e-mails da caixa de entrada, do mais novo para o mais velho.
func (c *Conta) Lista(n int) ([]Resumo, error) {
	cl, err := c.entra()
	if err != nil {
		return nil, explica(err)
	}
	defer cl.Close()
	s, err := cl.Select("INBOX", &imap.SelectOptions{ReadOnly: true}).Wait()
	if err != nil {
		return nil, explica(err)
	}
	r := []Resumo{}
	if s.NumMessages == 0 {
		return r, nil
	}
	de := uint32(1)
	if s.NumMessages > uint32(n) {
		de = s.NumMessages - uint32(n) + 1
	}
	q := imap.SeqSet{}
	q.AddRange(de, s.NumMessages)
	ms, err := cl.Fetch(q, itens).Collect()
	if err != nil {
		return nil, explica(err)
	}
	for _, m := range ms {
		r = append(r, resumo(m))
	}
	sort.Slice(r, func(i, j int) bool { return r[i].Uid > r[j].Uid })
	return r, nil
}

// novos devolve o que chegou depois do último número visto e o marcador novo da caixa.
func (c *Conta) novos(validade, ultimo uint32) ([]Resumo, uint32, uint32, error) {
	cl, err := c.entra()
	if err != nil {
		return nil, validade, ultimo, err
	}
	defer cl.Close()
	s, err := cl.Select("INBOX", &imap.SelectOptions{ReadOnly: true}).Wait()
	if err != nil {
		return nil, validade, ultimo, err
	}
	prox := uint32(s.UIDNext)
	if s.UIDValidity != validade || ultimo == 0 { // primeira vez: só marca o lugar, não mexe no que já estava lá
		if prox == 0 {
			prox = 1
		}
		return nil, s.UIDValidity, prox, nil
	}
	if prox != 0 && prox <= ultimo {
		return nil, validade, ultimo, nil
	}
	q := imap.UIDSet{}
	q.AddRange(imap.UID(ultimo), 0)
	ms, err := cl.Fetch(q, itens).Collect()
	if err != nil {
		return nil, validade, ultimo, err
	}
	r := []Resumo{}
	for _, m := range ms {
		if uint32(m.UID) >= ultimo {
			r = append(r, resumo(m))
		}
	}
	sort.Slice(r, func(i, j int) bool { return r[i].Uid < r[j].Uid })
	for _, x := range r {
		prox = max(prox, x.Uid+1)
	}
	return r, validade, prox, nil
}

// Carta é um e-mail aberto.
type Carta struct {
	Resumo
	Para   string   `json:"para"`
	Texto  string   `json:"texto"`
	Anexos []string `json:"anexos"`
	refs   string
	resp   string
}

func (c *Conta) Ler(uid uint32, marca bool) (*Carta, error) {
	cl, err := c.entra()
	if err != nil {
		return nil, explica(err)
	}
	defer cl.Close()
	if _, err := cl.Select("INBOX", &imap.SelectOptions{ReadOnly: !marca}).Wait(); err != nil {
		return nil, explica(err)
	}
	sec := &imap.FetchItemBodySection{Peek: true}
	o := *itens
	o.BodySection = []*imap.FetchItemBodySection{secCab, sec}
	q := imap.UIDSetNum(imap.UID(uid))
	ms, err := cl.Fetch(q, &o).Collect()
	if err != nil {
		return nil, explica(err)
	}
	if len(ms) == 0 {
		return nil, errors.New("este e-mail não está mais na caixa de entrada")
	}
	k := &Carta{Resumo: resumo(ms[0]), Anexos: []string{}}
	k.abre(ms[0].FindBodySection(sec))
	if marca && !k.Lido {
		cl.Store(q, &imap.StoreFlags{Op: imap.StoreFlagsAdd, Silent: true, Flags: []imap.Flag{imap.FlagSeen}}, nil).Close()
		k.Lido = true
	}
	return k, nil
}

func (k *Carta) abre(b []byte) {
	r, err := gomail.CreateReader(bytes.NewReader(b))
	if r == nil {
		k.Texto = "Não consegui abrir o conteúdo deste e-mail."
		return
	}
	_ = err
	if l, e := r.Header.AddressList("To"); e == nil {
		n := []string{}
		for _, a := range l {
			n = append(n, a.Address)
		}
		k.Para = strings.Join(n, ", ")
	}
	if l, e := r.Header.AddressList("Reply-To"); e == nil && len(l) > 0 {
		k.resp = l[0].Address
	}
	k.refs = strings.TrimSpace(r.Header.Get("References"))
	var txt, htm string
	for {
		p, err := r.NextPart()
		if err != nil && !message.IsUnknownCharset(err) {
			break
		}
		if p == nil {
			break
		}
		switch h := p.Header.(type) {
		case *gomail.InlineHeader:
			t, _, _ := h.ContentType()
			c, _ := io.ReadAll(io.LimitReader(p.Body, 2<<20))
			if t == "text/plain" && txt == "" {
				txt = string(c)
			} else if t == "text/html" && htm == "" {
				htm = string(c)
			}
		case *gomail.AttachmentHeader:
			n, _ := h.Filename()
			if n == "" {
				n = "anexo"
			}
			k.Anexos = append(k.Anexos, n)
		}
	}
	if strings.TrimSpace(txt) == "" {
		txt = semHTML(htm)
	}
	k.Texto = strings.TrimSpace(strings.ToValidUTF8(strings.ReplaceAll(txt, "\r\n", "\n"), ""))
}

var (
	reFora   = regexp.MustCompile(`(?is)<(style|script|head|title)[^>]*>.*?</(style|script|head|title)>|<!--.*?-->`)
	reQuebra = regexp.MustCompile(`(?i)<(br|/p|/div|/tr|/li|/h[1-6]|/table)[^>]*>`)
	reTag    = regexp.MustCompile(`(?s)<[^>]*>`)
	reEsp    = regexp.MustCompile(`[ \t\x{a0}\x{200b}\x{200c}\x{feff}\x{34f}]+`)
	reLin    = regexp.MustCompile(`\n\s*\n\s*(\n\s*)*`)
)

func semHTML(s string) string {
	s = reFora.ReplaceAllString(s, "")
	s = strings.NewReplacer("\r", " ", "\n", " ").Replace(s)
	s = reQuebra.ReplaceAllString(s, "\n")
	s = html.UnescapeString(reTag.ReplaceAllString(s, " "))
	return strings.TrimSpace(reLin.ReplaceAllString(reEsp.ReplaceAllString(s, " "), "\n\n"))
}

// Mexe arquiva, apaga ou marca um e-mail.
func (c *Conta) Mexe(uid uint32, o string) error {
	cl, err := c.entra()
	if err != nil {
		return explica(err)
	}
	defer cl.Close()
	if _, err := cl.Select("INBOX", nil).Wait(); err != nil {
		return explica(err)
	}
	q := imap.UIDSetNum(imap.UID(uid))
	switch o {
	case "lido", "naolido":
		op := imap.StoreFlagsAdd
		if o == "naolido" {
			op = imap.StoreFlagsDel
		}
		return explica(cl.Store(q, &imap.StoreFlags{Op: op, Silent: true, Flags: []imap.Flag{imap.FlagSeen}}, nil).Close())
	case "arquivar", "apagar":
		attrs := []imap.MailboxAttr{imap.MailboxAttrTrash}
		nomes := []string{"Trash", "Lixeira", "Deleted Items", "Itens Excluídos", "INBOX.Trash", "INBOX.Lixeira"}
		if o == "arquivar" {
			attrs = []imap.MailboxAttr{imap.MailboxAttrArchive, imap.MailboxAttrAll}
			nomes = []string{"Archive", "Arquivo", "Arquivados", "INBOX.Archive"}
		}
		l, err := cl.List("", "*", nil).Collect()
		if err != nil {
			return explica(err)
		}
		pasta := ""
		for _, a := range attrs {
			for _, m := range l {
				for _, x := range m.Attrs {
					if x == a && pasta == "" {
						pasta = m.Mailbox
					}
				}
			}
		}
		for _, n := range nomes {
			for _, m := range l {
				if pasta == "" && strings.EqualFold(m.Mailbox, n) {
					pasta = m.Mailbox
				}
			}
		}
		if pasta == "" {
			pasta = nomes[0]
			if err := cl.Create(pasta, nil).Wait(); err != nil {
				return explica(err)
			}
		}
		_, err = cl.Move(q, pasta).Wait()
		return explica(err)
	}
	return errors.New("pedido desconhecido")
}

// Envio é um e-mail para mandar.
type Envio struct {
	Para    string `json:"para"`
	Copia   string `json:"copia"`
	Assunto string `json:"assunto"`
	Texto   string `json:"texto"`
	Uid     uint32 `json:"uid"` // resposta a este e-mail
	auto    bool
	ref     string
	refs    string
}

func lista(s string) ([]*gomail.Address, error) {
	s = strings.NewReplacer(";", ",", "\n", ",").Replace(s)
	r := []*gomail.Address{}
	if strings.TrimSpace(strings.Trim(s, ", ")) == "" {
		return r, nil
	}
	l, err := mail.ParseAddressList(strings.Trim(strings.TrimSpace(s), ", "))
	if err != nil {
		return nil, errors.New("confira o endereço de e-mail de quem vai receber")
	}
	for _, a := range l {
		r = append(r, (*gomail.Address)(a))
	}
	return r, nil
}

func (c *Conta) monta(e Envio) ([]byte, []string, error) {
	para, err := lista(e.Para)
	if err != nil {
		return nil, nil, err
	}
	cc, err := lista(e.Copia)
	if err != nil {
		return nil, nil, err
	}
	if len(para)+len(cc) == 0 {
		return nil, nil, errors.New("falta dizer para quem é o e-mail")
	}
	if strings.TrimSpace(e.Texto) == "" {
		return nil, nil, errors.New("o e-mail está vazio")
	}
	var h gomail.Header
	h.SetDate(time.Now())
	h.SetAddressList("From", []*gomail.Address{{Name: c.Nome, Address: c.Email}})
	if len(para) > 0 {
		h.SetAddressList("To", para)
	}
	if len(cc) > 0 {
		h.SetAddressList("Cc", cc)
	}
	h.SetSubject(strings.NewReplacer("\r", " ", "\n", " ").Replace(e.Assunto))
	if err := h.GenerateMessageIDWithHostname(c.Email[strings.LastIndex(c.Email, "@")+1:]); err != nil {
		return nil, nil, err
	}
	if e.ref != "" {
		h.SetMsgIDList("In-Reply-To", []string{e.ref})
		h.Set("References", strings.TrimSpace(e.refs+" <"+e.ref+">"))
	}
	if e.auto {
		h.Set("Auto-Submitted", "auto-replied")
		h.Set("X-Auto-Response-Suppress", "All")
	}
	h.SetContentType("text/plain", map[string]string{"charset": "utf-8"})
	h.Set("Content-Transfer-Encoding", "quoted-printable")
	var b bytes.Buffer
	w, err := gomail.CreateSingleInlineWriter(&b, h)
	if err != nil {
		return nil, nil, err
	}
	io.WriteString(w, strings.ReplaceAll(strings.ReplaceAll(e.Texto, "\r\n", "\n"), "\n", "\r\n"))
	w.Close()
	t := []string{}
	for _, a := range append(para, cc...) {
		t = append(t, a.Address)
	}
	return b.Bytes(), t, nil
}

// Envia manda o e-mail. Para resposta, junta o assunto e a conversa de antes.
func (c *Conta) Envia(e Envio) error {
	if e.Uid != 0 {
		k, err := c.Ler(e.Uid, false)
		if err != nil {
			return err
		}
		if e.Para == "" {
			if e.Para = k.resp; e.Para == "" {
				e.Para = k.Email
			}
		}
		if e.Assunto == "" {
			if e.Assunto = k.Assunto; !strings.HasPrefix(strings.ToLower(e.Assunto), "re:") {
				e.Assunto = "Re: " + e.Assunto
			}
		}
		e.ref, e.refs = k.id, k.refs
		if q := []rune(k.Texto); len(q) > 0 && !e.auto {
			if len(q) > 4000 {
				q = q[:4000]
			}
			e.Texto += fmt.Sprintf("\n\nEm %s, %s escreveu:\n> %s", time.UnixMilli(k.Quando).Format("02/01/2006 15:04"), k.De, strings.ReplaceAll(string(q), "\n", "\n> "))
		}
	}
	b, para, err := c.monta(e)
	if err != nil {
		return err
	}
	return explica(c.despacha(b, para))
}

func (c *Conta) smtp() (*smtp.Client, error) {
	h, porta, err := net.SplitHostPort(c.Smtp)
	if err != nil {
		return nil, err
	}
	d := &net.Dialer{Timeout: 20 * time.Second}
	var k net.Conn
	if porta == "465" || tlsProva != nil {
		k, err = tls.DialWithDialer(d, "tcp", c.Smtp, cfgTLS(c.Smtp))
	} else {
		k, err = d.Dial("tcp", c.Smtp)
	}
	if err != nil {
		return nil, err
	}
	k.SetDeadline(time.Now().Add(90 * time.Second))
	s, err := smtp.NewClient(k, h)
	if err != nil {
		k.Close()
		return nil, err
	}
	if _, ok := k.(*tls.Conn); !ok {
		if ok, _ := s.Extension("STARTTLS"); !ok { // sem proteção, a senha iria aberta
			s.Close()
			return nil, errors.New("certificate: servidor sem proteção")
		}
		if err := s.StartTLS(cfgTLS(c.Smtp)); err != nil {
			s.Close()
			return nil, err
		}
	}
	_, mec := s.Extension("AUTH")
	var a smtp.Auth = smtp.PlainAuth("", c.Login, c.senha, h)
	if !strings.Contains(mec, "PLAIN") && strings.Contains(mec, "LOGIN") {
		a = loginAuth{c.Login, c.senha}
	}
	if err := s.Auth(a); err != nil {
		s.Close()
		return nil, err
	}
	return s, nil
}

type loginAuth struct{ u, p string }

func (a loginAuth) Start(s *smtp.ServerInfo) (string, []byte, error) {
	if !s.TLS {
		return "", nil, errors.New("sem proteção")
	}
	return "LOGIN", nil, nil
}
func (a loginAuth) Next(b []byte, mais bool) ([]byte, error) {
	if !mais {
		return nil, nil
	}
	if strings.HasPrefix(strings.ToLower(string(b)), "user") {
		return []byte(a.u), nil
	}
	return []byte(a.p), nil
}

func (c *Conta) despacha(b []byte, para []string) error {
	s, err := c.smtp()
	if err != nil {
		return err
	}
	defer s.Close()
	if err := s.Mail(c.Email); err != nil {
		return err
	}
	for _, p := range para {
		if err := s.Rcpt(p); err != nil {
			return err
		}
	}
	w, err := s.Data()
	if err != nil {
		return err
	}
	if _, err := w.Write(b); err != nil {
		return err
	}
	if err := w.Close(); err != nil {
		return err
	}
	s.Quit()
	return nil
}

// Testa entra nas duas pontas: receber e enviar.
func (c *Conta) Testa() error {
	if err := c.completa(); err != nil {
		return err
	}
	cl, err := c.entra()
	if err != nil {
		return explica(err)
	}
	cl.Close()
	s, err := c.smtp()
	if err != nil {
		return explica(err)
	}
	s.Quit()
	return nil
}

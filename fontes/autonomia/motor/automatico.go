package motor

import (
	"mime"
	"strings"
	"time"

	"github.com/emersion/go-message/charset"
)

var mimeDecoder = mime.WordDecoder{CharsetReader: charset.Reader}

// Regra: o que fazer sozinho com um e-mail que chega.
type Regra struct {
	Id      string `json:"id"`
	Ativa   bool   `json:"ativa"`
	De      string `json:"de"`      // parte do nome ou do endereço
	Assunto string `json:"assunto"` // parte do assunto
	Faz     string `json:"faz"`     // responder, arquivar, lido, encaminhar, avisar
	Texto   string `json:"texto"`
	Para    string `json:"para"` // para quem encaminhar
}

// Programado: e-mail que sai sozinho em uma data, uma vez ou sempre.
type Programado struct {
	Id      string `json:"id"`
	Ativa   bool   `json:"ativa"`
	Para    string `json:"para"`
	Assunto string `json:"assunto"`
	Texto   string `json:"texto"`
	Quando  string `json:"quando"` // 2006-01-02T15:04, hora do computador
	Repete  string `json:"repete"` // "", dia, util, semana, mes
}

// Ausencia responde a todo mundo enquanto a pessoa está fora.
type Ausencia struct {
	Ativa bool   `json:"ativa"`
	De    string `json:"de"`  // 2006-01-02
	Ate   string `json:"ate"` // 2006-01-02
	Texto string `json:"texto"`
}

func bate(parte, inteiro string) bool {
	return parte == "" || strings.Contains(simples(inteiro), simples(parte))
}

var semAcento = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "é", "e", "ê", "e", "í", "i", "ó", "o", "ô", "o", "õ", "o", "ú", "u", "ü", "u", "ç", "c")

func simples(s string) string { return semAcento.Replace(strings.ToLower(strings.TrimSpace(s))) }

func (r Regra) serve(m Resumo) bool {
	return r.Ativa && (r.De != "" || r.Assunto != "") && bate(r.De, m.De+" "+m.Email) && bate(r.Assunto, m.Assunto)
}

func (a Ausencia) vale(t time.Time) bool {
	d := t.Format("2006-01-02")
	return a.Ativa && strings.TrimSpace(a.Texto) != "" && (a.De == "" || d >= a.De) && (a.Ate == "" || d <= a.Ate)
}

const forma = "2006-01-02T15:04"

// vez devolve a última hora marcada que já passou, ou zero se ainda não chegou nenhuma.
func (p Programado) vez(agora time.Time) time.Time {
	t0, err := time.ParseInLocation(forma, p.Quando, agora.Location())
	if err != nil || agora.Before(t0) {
		return time.Time{}
	}
	ult := t0
	for i := 1; p.Repete != ""; i++ {
		var t time.Time
		switch p.Repete {
		case "dia", "util":
			t = t0.AddDate(0, 0, i)
		case "semana":
			t = t0.AddDate(0, 0, 7*i)
		case "mes": // dia 31 vira o último dia nos meses menores
			a := time.Date(t0.Year(), t0.Month()+time.Month(i), 1, t0.Hour(), t0.Minute(), 0, 0, t0.Location())
			t = a.AddDate(0, 0, min(t0.Day(), a.AddDate(0, 1, -1).Day())-1)
		default:
			return ult
		}
		if t.After(agora) {
			break
		}
		if p.Repete == "util" && (t.Weekday() == time.Saturday || t.Weekday() == time.Sunday) {
			continue
		}
		ult = t
	}
	if p.Repete == "util" && (ult.Weekday() == time.Saturday || ult.Weekday() == time.Sunday) {
		return time.Time{}
	}
	return ult
}

// deve diz se é hora de mandar. ultima é a vez que já foi mandada. Se o computador ficou desligado,
// o e-mail atrasado ainda sai no mesmo dia; depois disso, a pessoa é avisada e decide.
func (p Programado) deve(agora time.Time, ultima string) (vez time.Time, manda, perdeu bool) {
	v := p.vez(agora)
	if !p.Ativa || v.IsZero() || v.Format(forma) <= ultima {
		return v, false, false
	}
	if agora.Sub(v) <= 12*time.Hour {
		return v, true, false
	}
	return v, false, p.Repete == ""
}

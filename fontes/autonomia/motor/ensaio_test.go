package motor

import (
	"fmt"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"
)

// TestEnsaio deixa o programa ligado com um e-mail de mentira, para testar a tela. Só roda com ENSAIO=arquivo.
func TestEnsaio(t *testing.T) {
	arq := os.Getenv("ENSAIO")
	if arq == "" {
		t.Skip()
	}
	c, u, cx := casa(t)
	conhecidos["casa.com"] = [2]string{c.Imap, c.Smtp}
	s := servidor(t, nil)
	chega(t, u, simplesM)
	chega(t, u, strings.ReplaceAll(strings.ReplaceAll(simplesM, "ana@", "beto@"), "=?UTF-8?Q?Ana_J=C3=BAlia?=", "Beto"))
	end, h, l, err := s.Abre(os.DirFS("../tela"))
	if err != nil {
		t.Fatal(err)
	}
	go http.Serve(l, h)
	os.WriteFile(arq, []byte(end), 0o600)
	for i := 0; i < 1200; i++ {
		time.Sleep(200 * time.Millisecond)
		if _, err := os.Stat(arq + ".chega"); err == nil {
			os.Remove(arq + ".chega")
			chega(t, u, strings.ReplaceAll(simplesM, "ana@", "carla@"))
			s.chama()
		}
		os.WriteFile(arq+".saiu", []byte(fmt.Sprint(cx.n(), "\n", strings.Join(cx.msg, "\n=====\n"))), 0o600)
		if _, err := os.Stat(arq + ".fim"); err == nil {
			return
		}
	}
}

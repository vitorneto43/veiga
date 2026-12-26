// Autonomia: comunicação para quem não fala. Abre a janela e cuida dos e-mails e da agenda.
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"

	"veigasoftwares.com.br/autonomia/motor"
)

//go:embed all:tela
var telas embed.FS

func main() {
	if len(os.Args) > 1 && os.Args[1] == "--junto" { // o instalador pede para abrir junto com o computador
		motor.Junto()
		return
	}
	if err := abre(); err != nil {
		if p, e := motor.Pasta(); e == nil {
			os.WriteFile(filepath.Join(p, "erro.txt"), []byte(err.Error()), 0o600)
		}
		fmt.Fprintln(os.Stderr, "Não consegui abrir o Autonomia:", err)
		os.Exit(1)
	}
}

func abre() error {
	s, err := motor.Novo()
	if err != nil {
		return err
	}
	t, err := fs.Sub(telas, "tela")
	if err != nil {
		return err
	}
	u, h, l, err := s.Abre(t)
	if err != nil {
		return err
	}
	go (&http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second}).Serve(l)
	if os.Getenv("AUTONOMIA_SEM_JANELA") != "" {
		fmt.Println(u)
	} else {
		janela(u)
	}
	s.Espera()
	return nil
}

// janela abre um navegador sem barra de endereço, com um espaço só do Autonomia.
// Assim ele pode falar sozinho (os avisos da agenda) e não dorme quando fica atrás de outra janela.
func janela(u string) {
	p, _ := motor.Pasta()
	a := []string{"--app=" + u, "--user-data-dir=" + filepath.Join(p, "janela"), "--no-first-run", "--no-default-browser-check", "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--start-maximized", "--lang=pt-BR"}
	switch runtime.GOOS {
	case "windows":
		for _, n := range []string{`Microsoft\Edge\Application\msedge.exe`, `Google\Chrome\Application\chrome.exe`} {
			for _, b := range []string{os.Getenv("ProgramFiles(x86)"), os.Getenv("ProgramFiles"), os.Getenv("LocalAppData")} {
				if q := filepath.Join(b, n); b != "" {
					if _, err := os.Stat(q); err == nil && exec.Command(q, a...).Start() == nil {
						return
					}
				}
			}
		}
		exec.Command("rundll32", "url.dll,FileProtocolHandler", u).Start()
	case "darwin":
		exec.Command("open", u).Start()
	default:
		for _, n := range []string{"microsoft-edge-stable", "microsoft-edge", "google-chrome-stable", "google-chrome", "chromium", "chromium-browser", "brave-browser"} {
			if q, err := exec.LookPath(n); err == nil && exec.Command(q, a...).Start() == nil {
				return
			}
		}
		if exec.Command("xdg-open", u).Start() != nil {
			fmt.Println("Abra este endereço no navegador:", u)
		}
	}
}

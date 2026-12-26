package motor

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"sync"
)

// Voz do sistema, usada quando a janela não tem nenhuma voz em português (acontece no Linux).
var (
	vozMu   sync.Mutex
	falando *exec.Cmd
)

func programaVoz() (string, []string) {
	if runtime.GOOS == "darwin" {
		return "/usr/bin/say", nil
	}
	for _, n := range []string{"espeak-ng", "espeak"} {
		if q, err := exec.LookPath(n); err == nil {
			return q, []string{"-v", "pt-br", "--stdin"}
		}
	}
	return "", nil
}
func temVoz() bool { q, _ := programaVoz(); return q != "" }

func fala(t string, vel float64, para bool) {
	vozMu.Lock()
	defer vozMu.Unlock()
	if falando != nil && falando.Process != nil {
		falando.Process.Kill()
		falando = nil
	}
	q, a := programaVoz()
	if para || q == "" || strings.TrimSpace(t) == "" {
		return
	}
	if vel <= 0 {
		vel = 1
	}
	if runtime.GOOS != "darwin" {
		a = append(a, "-s", strconv.Itoa(int(160*vel)))
	}
	k := exec.Command(q, a...)
	k.Stdin = strings.NewReader(t)
	if k.Start() == nil {
		falando = k
		go k.Wait()
	}
}

// Junto faz o programa abrir junto com o computador.
func Junto() { t := true; abreJunto(&t) }

// abreJunto liga ou desliga a abertura junto com o computador. Sem pedido, só diz como está.
func abreJunto(liga *bool) bool {
	e, err := os.Executable()
	if err != nil {
		return false
	}
	c, _ := os.UserHomeDir()
	var p, t string
	switch runtime.GOOS {
	case "windows":
		p = filepath.Join(os.Getenv("APPDATA"), `Microsoft\Windows\Start Menu\Programs\Startup\Autonomia.vbs`)
		t = "\ufeffCreateObject(\"WScript.Shell\").Run \"\"\"" + e + "\"\"\", 1, False\r\n"
	case "darwin":
		p = filepath.Join(c, "Library/LaunchAgents/br.com.veigasoftwares.autonomia.plist")
		t = `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>Label</key><string>br.com.veigasoftwares.autonomia</string><key>ProgramArguments</key><array><string>/usr/bin/open</string><string>-a</string><string>/Applications/Autonomia.app</string></array><key>RunAtLoad</key><true/></dict></plist>`
	default:
		p = filepath.Join(c, ".config/autostart/autonomia.desktop")
		t = "[Desktop Entry]\nType=Application\nName=Autonomia\nExec=\"" + e + "\"\n"
	}
	if liga != nil {
		if *liga {
			os.MkdirAll(filepath.Dir(p), 0o755)
			b := []byte(t)
			if runtime.GOOS == "windows" { // o Windows lê este arquivo em UTF-16
				b = utf16(t)
			}
			os.WriteFile(p, b, 0o644)
		} else {
			os.Remove(p)
		}
	}
	_, err = os.Stat(p)
	return err == nil
}

func utf16(s string) []byte {
	b := []byte{}
	for _, r := range s { // só caminhos comuns: letras fora do plano básico não aparecem em pastas do Windows
		b = append(b, byte(r), byte(r>>8))
	}
	return b
}

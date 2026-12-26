package motor

import (
	"os"
	"os/exec"
	"strings"
)

func (c cofre) guarda(conta, senha string) error {
	if q, err := exec.LookPath("secret-tool"); err == nil {
		k := exec.Command(q, "store", "--label=Autonomia", "programa", "autonomia", "conta", conta)
		k.Stdin = strings.NewReader(senha)
		if k.Run() == nil {
			if s, err := chaveiro(conta); err == nil && s == senha {
				os.Remove(c.arq())
				return nil
			}
		}
	}
	return c.guardaArq([]byte(senha)) // só o dono do arquivo consegue ler
}
func chaveiro(conta string) (string, error) {
	b, err := exec.Command("secret-tool", "lookup", "programa", "autonomia", "conta", conta).Output()
	return string(b), err
}
func (c cofre) abre(conta string) (string, error) {
	if b, err := os.ReadFile(c.arq()); err == nil {
		return string(b), nil
	}
	return chaveiro(conta)
}
func (c cofre) apaga(conta string) {
	os.Remove(c.arq())
	exec.Command("secret-tool", "clear", "programa", "autonomia", "conta", conta).Run()
}

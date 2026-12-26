package motor

import (
	"encoding/hex"
	"os/exec"
	"strings"
)

const servico = "Autonomia - e-mail"

func aspas(s string) string {
	return `"` + strings.NewReplacer(`\`, `\\`, `"`, `\"`).Replace(s) + `"`
}

// A senha vai pela entrada do comando, para não aparecer na lista de programas abertos.
func (c cofre) guarda(conta, senha string) error {
	k := exec.Command("/usr/bin/security", "-i")
	k.Stdin = strings.NewReader("add-generic-password -U -a " + aspas(conta) + " -s " + aspas(servico) + " -w " + hex.EncodeToString([]byte(senha)) + "\n")
	if err := k.Run(); err != nil {
		return err
	}
	_, err := c.abre(conta)
	return err
}
func (c cofre) abre(conta string) (string, error) {
	b, err := exec.Command("/usr/bin/security", "find-generic-password", "-a", conta, "-s", servico, "-w").Output()
	if err != nil {
		return "", err
	}
	s, err := hex.DecodeString(strings.TrimSpace(string(b)))
	return string(s), err
}
func (c cofre) apaga(conta string) {
	exec.Command("/usr/bin/security", "delete-generic-password", "-a", conta, "-s", servico).Run()
}

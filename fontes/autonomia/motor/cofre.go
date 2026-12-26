package motor

import (
	"os"
	"path/filepath"
)

// cofre guarda a senha do e-mail do jeito mais seguro que o computador oferece:
// no Windows, cifrada para o usuário; no Mac, nas Chaves; no Linux, no chaveiro, se houver.
type cofre struct{ pasta string }

func (c cofre) arq() string { return filepath.Join(c.pasta, "segredo") }

func (c cofre) guardaArq(b []byte) error { return os.WriteFile(c.arq(), b, 0o600) }

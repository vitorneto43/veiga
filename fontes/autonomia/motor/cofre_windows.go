package motor

import (
	"errors"
	"os"
	"unsafe"

	"golang.org/x/sys/windows"
)

func blob(b []byte) *windows.DataBlob {
	if len(b) == 0 {
		return &windows.DataBlob{}
	}
	return &windows.DataBlob{Size: uint32(len(b)), Data: &b[0]}
}
func tira(b *windows.DataBlob) []byte {
	r := append([]byte{}, unsafe.Slice(b.Data, b.Size)...)
	windows.LocalFree(windows.Handle(unsafe.Pointer(b.Data)))
	return r
}

func (c cofre) guarda(conta, senha string) error {
	var o windows.DataBlob
	if err := windows.CryptProtectData(blob([]byte(senha)), nil, blob([]byte(conta)), 0, nil, windows.CRYPTPROTECT_UI_FORBIDDEN, &o); err != nil {
		return err
	}
	return c.guardaArq(tira(&o))
}
func (c cofre) abre(conta string) (string, error) {
	b, err := os.ReadFile(c.arq())
	if err != nil {
		return "", err
	}
	if len(b) == 0 {
		return "", errors.New("vazio")
	}
	var o windows.DataBlob
	if err := windows.CryptUnprotectData(blob(b), nil, blob([]byte(conta)), 0, nil, windows.CRYPTPROTECT_UI_FORBIDDEN, &o); err != nil {
		return "", err
	}
	return string(tira(&o)), nil
}
func (c cofre) apaga(string) { os.Remove(c.arq()) }

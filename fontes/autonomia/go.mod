module veigasoftwares.com.br/autonomia

go 1.26

require (
	github.com/emersion/go-imap/v2 v2.0.0
	github.com/emersion/go-message v0.0.0
	github.com/emersion/go-sasl v0.0.0
	golang.org/x/sys v0.0.0
	golang.org/x/text v0.0.0
)

replace (
	github.com/emersion/go-imap/v2 => ./terceiros/go-imap
	github.com/emersion/go-message => ./terceiros/go-message
	github.com/emersion/go-sasl => ./terceiros/go-sasl
	golang.org/x/sys => ./terceiros/sys
	golang.org/x/text => ./terceiros/text
)

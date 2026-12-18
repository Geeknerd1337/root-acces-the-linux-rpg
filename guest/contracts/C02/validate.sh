f=/work/dispatch/config.ini
[ -f "$f" ] || exit 10
awk '
/^[ \t]*([#;]|$)/ {next}
{gsub(/^[ \t]+|[ \t]+$/, ""); sub(/[ \t]*=[ \t]*/, "=")}
$0=="port=8081" {p++;next}
$0=="retry=3" {r++;next}
$0=="depot=west" {d++;next}
{bad=1}
END {exit (bad || p!=1 || r!=1 || d!=1)}
' "$f" || exit 12

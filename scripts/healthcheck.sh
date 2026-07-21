#!/usr/bin/env bash
# iching-app 健康检查:64 卦 × (en + zh-TW) + 关键页 + 内容断言
set -uo pipefail
BASE="http://127.0.0.1:3000"
fail=0
chk() {
  local path="$1" code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE$path")
  if [ "$code" != "200" ]; then echo "FAIL  $code  $path"; fail=1; fi
}
chkc() {
  local path="$1" needle="$2"
  if ! curl -s "$BASE$path" | grep -q "$needle"; then
    echo "FAIL  content-miss '$needle'  $path"; fail=1
  fi
}
for n in $(seq 1 64); do
  chk "/en/hexagrams/$n"
  chk "/zh-TW/hexagrams/$n"
done
chk "/en"
chk "/zh-TW"
chkc "/en/hexagrams/26" "Career"
chkc "/en/hexagrams/26" "Relationships"
if [ "$fail" = "0" ]; then echo "ALL GREEN ($(date))"; fi
exit $fail

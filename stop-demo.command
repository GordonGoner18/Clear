#!/bin/zsh
set -e
file="$HOME/Library/Application Support/Prozrachno/pid"
[[ -f "$file" ]] || { echo 'Показ уже остановлен.'; exit 0; }
pid=$(cat "$file")
[[ "$pid" == <-> && "$(ps -p "$pid" -o command=)" == *start-demo.command* ]] || { echo 'Процесс показа не найден.'; exit 1; }
kill -TERM "$pid"
echo 'Останавливаю показ…'

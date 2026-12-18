#!/bin/zsh
set -eu
umask 077
cd "$HOME/Library/Application Support/Prozrachno" || exit 1
if [[ ! -s access.txt || ! -f pid ]] || ! kill -0 "$(cat pid)" 2>/dev/null; then
  echo 'Показ остановлен. Сначала откройте start-demo.command.'
  exit 1
fi

url=$(head -n 1 access.txt)
if ! printf '%s\n' "$url" | grep -Eq '^https://[a-zA-Z0-9-]+\.(app\.)?(lhr\.life|localhost\.run|localhostrun\.com)$'; then
  echo 'Адрес обновляется. Повторите через несколько секунд.'
  exit 1
fi
echo "Адрес для телефона — $url"
file="site-${url[9,-1]%%.*}.png"
swift - "$url" "$file" <<'SWIFT'
import Foundation
import CoreImage

let address = CommandLine.arguments[1]
let file = URL(fileURLWithPath: CommandLine.arguments[2])
let filter = CIFilter(name: "CIQRCodeGenerator", parameters: [
    "inputMessage": Data(address.utf8), "inputCorrectionLevel": "M"
])
guard let qr = filter?.outputImage else { exit(1) }
let paper = CIImage(color: CIColor.white).cropped(to: qr.extent.insetBy(dx: -4, dy: -4))
let code = qr.composited(over: paper).transformed(by: CGAffineTransform(scaleX: 12, y: 12))
let context = CIContext()
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: context, options: nil)
let result = detector?.features(in: code).first as? CIQRCodeFeature
guard result?.messageString == address else { exit(1) }
try context.writePNGRepresentation(of: code, to: file, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())
SWIFT
if [[ "$url" != "$(head -n 1 access.txt)" ]]; then
  echo 'Ссылка изменилась. Откройте show-qr.command ещё раз.'
  exit 1
fi
if [[ "${1:-}" != --no-open ]]; then open "$file"; fi

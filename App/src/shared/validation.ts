export function passwordError(data: FormData) {
  const password = String(data.get('password'))
  if (password !== data.get('repeat')) return 'Пароли не совпадают.'
  if (!/^(?=.*[A-Za-zА-Яа-я])(?=.*\d)\S{8,20}$/.test(password)) {
    return 'Введите от 8 до 20 символов с буквой и цифрой, без пробелов.'
  }
  return ''
}

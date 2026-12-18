import { expect, test, type Page } from '@playwright/test'

const user = { name: 'Лидия', email: 'demo@example.org', regdate: '2026-01-21', auntication: null }
const answer = { header: 'Нужна осторожность', explanation: 'Уточните, кто прислал ссылку.' }

async function mockApi(page: Page, signedIn = false) {
  const calls: string[] = []
  await page.route('**/users/**', async (route) => {
    const path = new URL(route.request().url()).pathname.split('/').pop()!
    calls.push(path)
    switch (path) {
      case 'auntification':
        return signedIn ? route.fulfill({ json: user }) : route.fulfill({ status: 401 })
      case 'login':
      case 'checkcodefortosteps':
        signedIn = true
        return route.fulfill({ json: user })
      case 'gethistory':
        return route.fulfill({
          json: [
            {
              id: 1,
              reqestdate: '2026-02-01',
              reqesttext: 'Старая запись',
              responsetext: 'Неверный формат',
            },
            {
              id: 2,
              reqestdate: '2026-02-02',
              reqesttext: 'Проверка ссылки',
              responsetext: JSON.stringify(answer),
            },
          ],
        })
      case 'aiqestion':
        return route.fulfill({ json: { answer } })
      case 'check-password-for-auth':
        return route.fulfill({ json: { status: false, ondate: null } })
      case 'check-to-step-auntefication':
        return route.fulfill({ json: { status: true, ondate: '22.02.2026' } })
      case 'Recovery-Password-code':
        return route.fulfill({
          body: route.request().postDataJSON().code === '123' ? 'success' : 'не верный код',
        })
      case 'new-password':
        return route.fulfill({ body: 'success' })
      case 'logout':
        signedIn = false
        return route.fulfill({ json: true })
      default:
        return route.fulfill({ status: 204 })
    }
  })
  return calls
}

async function credentials(page: Page) {
  await page.fill('input[name=email]', user.email)
  await page.fill('input[name=password]', 'Example123')
  await page.getByRole('checkbox').check()
  await page.locator('form .button').click()
}

test('Примеры работают без ИИ, мобильное меню и страница 404', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const calls = await mockApi(page)
  await page.goto('/')
  await page.getByText('СМС от банка').click()
  await expect(page.getByText('Небезопасно')).toBeVisible()
  expect(calls).not.toContain('aiqestion')
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true)
  await page.getByLabel('Открыть меню').click()
  await page.getByRole('link', { name: 'Помощь' }).click()
  await page.locator('summary').first().click()
  await expect(page.locator('details[open]')).toHaveCount(1)
  await page.goto('/нет-страницы')
  await page.getByText('На главную').click()
  await expect(page.locator('#question')).toBeVisible()
})

test('Черновик переживает вход, проверка запускается по Enter', async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
  await page.fill('#question', 'Ссылка из письма')
  await page.getByRole('button', { name: 'Проверить' }).click()
  await page.getByText('Войти и продолжить').click()
  await credentials(page)
  await expect(page.locator('#question')).toHaveValue('Ссылка из письма')
  await page.press('#question', 'Enter')
  await expect(page.locator('.feedback')).toContainText(answer.explanation)
  await expect(page.locator('.top-notice')).toHaveCount(0)
})

test('Закрытый адрес, двухэтапный вход, история после перезагрузки и выход', async ({ page }) => {
  await mockApi(page)
  await page.route('**/users/login', (route) => route.fulfill({ json: { auntication: '2026-02-10' } }))
  await page.goto('/account/history')
  await expect(page).toHaveURL(/\/login$/)
  await credentials(page)
  await page.fill('[name=code]', '123')
  await page.getByRole('button', { name: 'Подтвердить' }).click()
  await expect(page).toHaveURL(/\/account\/history$/)
  await page.reload()
  await page.getByText('Проверка ссылки').click()
  await expect(page.getByRole('dialog')).toContainText(answer.explanation)
  await page.keyboard.press('Escape')
  await page.getByText('Старая запись').click()
  await expect(page.getByText('Не удалось прочитать ответ.')).toBeVisible()
  await page.getByLabel('Закрыть', { exact: true }).click()
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/account')
  await expect(page).toHaveURL(/\/login$/)
})

test('Регистрация создаёт аккаунт только после кода', async ({ page }) => {
  const calls = await mockApi(page)
  await page.goto('/register')
  await page.fill('[name=name]', user.name)
  await page.fill('[name=repeat]', 'Example123')
  await credentials(page)
  await page.fill('[name=code]', '123')
  expect(calls).not.toContain('reg')
  await page.getByRole('button', { name: 'Подтвердить' }).click()
  await expect(page.getByText(/Аккаунт создан/)).toBeVisible()
  expect(calls.slice(-3)).toEqual(['send-reg-code', 'check-reg-code', 'reg'])
})

test('Восстановление обрабатывает неверный код даже при HTTP 200', async ({ page }) => {
  await mockApi(page)
  await page.goto('/recovery')
  await page.fill('input[type=email]', user.email)
  await page.getByText('Получить код').click()
  await page.fill('[name=code]', '111')
  await page.getByText('Проверить код').click()
  await expect(page.getByRole('alert')).toContainText('Неверный код')
  await page.fill('[name=code]', '123')
  await page.getByText('Проверить код').click()
  await page.fill('[name=password]', 'Example123')
  await page.fill('[name=repeat]', 'Example123')
  await page.getByText('Сохранить пароль').click()
  await expect(page.getByText(/Пароль изменён/)).toBeVisible()
})

test('Смена имени и двухэтапная проверка', async ({ page }) => {
  await mockApi(page, true)
  await page.goto('/account')
  await page.getByText('Изменить имя').click()
  await page.fill('[name=name]', 'Нина')
  await page.fill('[name=password]', 'Example123')
  await page.getByText('Сохранить имя').click()
  await expect(page.getByText('Нина')).toBeVisible()
  await page.getByText('Безопасность').click()
  await page.getByText('Двухэтапная проверка').click()
  await page.fill('[name=password]', 'Example123')
  await page.getByText('Подтвердить').click()
  await page.getByText('Включить проверку').click()
  await page.fill('[name=code]', '123')
  await page.getByText('Подтвердить').click()
  await expect(page.getByRole('status')).toContainText('включена')
})

test('Пустой ответ ИИ не оставляет форму в режиме ожидания', async ({ page }) => {
  await mockApi(page, true)
  await page.route('**/users/aiqestion', (route) => route.fulfill({ status: 204 }))
  await page.goto('/')
  await page.fill('#question', 'Проверка')
  await page.getByRole('button', { name: 'Проверить' }).click()
  await expect(page.getByText(/Нет ответа от ИИ/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Проверить' })).toBeEnabled()
})

test('Смена пароля из кабинета возвращает к форме входа с сообщением', async ({ page }) => {
  await mockApi(page, true)
  await page.goto('/account/password')
  await page.getByText('Получить код').click()
  await page.fill('[name=code]', '123')
  await page.getByText('Проверить код').click()
  await page.fill('[name=password]', 'Example123')
  await page.fill('[name=repeat]', 'Example123')
  await page.getByText('Сохранить пароль').click()
  await expect(page.getByText(/Пароль изменён/)).toBeVisible()
})

test('Удаление аккаунта требует отдельного подтверждения', async ({ page }) => {
  const calls = await mockApi(page, true)
  await page.goto('/account/security')
  await page.getByText('Удалить аккаунт').click()
  await page.fill('[name=password]', 'Example123')
  await page.getByText('Удалить навсегда').click()
  expect(calls).not.toContain('delete-acount')
  await page.getByRole('checkbox').check()
  await page.getByText('Удалить навсегда').click()
  await expect(page).toHaveURL(/\/$/)
  expect(calls).toContain('delete-acount')
})

test('При недоступном API примеры по-прежнему открываются', async ({ page }) => {
  await page.route('**/users/**', (route) => route.abort())
  await page.goto('/')
  await page.getByText('Ссылка на доставку').click()
  await expect(page.getByText('Нужна осторожность')).toBeInViewport()
  await page.getByText('Напоминание о записи').click()
  await expect(page.getByText('Явных признаков угрозы нет')).toBeVisible()
  await page.goto('/account')
  await expect(page.getByText('Не удалось подключиться к серверу.')).toBeVisible()
})

test('Только приглашение войти всплывает сверху, разбор остаётся под формой', async ({ page }) => {
  await mockApi(page)
  await page.goto('/')
  const field = page.locator('#question')
  const notice = page.locator('.top-notice')
  const check = page.getByRole('button', { name: 'Проверить' })
  await check.click()
  await expect(page.locator('.feedback')).toContainText('Вставьте ссылку')
  await expect(notice).toHaveCount(0)
  await page.getByText('СМС от банка').click()
  await expect(page.locator('.feedback')).toContainText('Небезопасно')
  await expect(notice).toHaveCount(0)
  await check.click()
  await expect(notice).toContainText('войдите в аккаунт')
  await expect(notice).toHaveCSS('position', 'fixed')
  await expect(notice).not.toContainText('Небезопасно')
  await page.keyboard.press('Escape')
  await expect(notice).toHaveCount(0)
  await expect(page.locator('.feedback')).toContainText('Небезопасно')
  await expect(field).toHaveValue(/Ваша карта/)
})

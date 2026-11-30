import { BanksObject } from '../src/constants'
import { QRPay, QRPayRangeError } from '../src'

const bankAccount = { bankBin: BanksObject.acb.bin, bankNumber: '257678859' }

test('VietQR Static', () => {
  const qrPay = QRPay.initVietQR({
    bankBin: BanksObject.acb.bin,
    bankNumber: '257678859',
  })
  const content = qrPay.build()

  expect(qrPay.initMethod).toBe('11')
  expect(content).toBe('00020101021138530010A0000007270123000697041601092576788590208QRIBFTTA53037045802VN6304AE9F')
})

test('VietQR Dynamic', () => {
  const qrPay = QRPay.initVietQR({
    bankBin: BanksObject.acb.bin,
    bankNumber: '257678859',
    amount: '10000',
    purpose: 'Chuyen tien',
  })
  const content = qrPay.build()

  expect(qrPay.initMethod).toBe('12')
  expect(content).toBe('00020101021238530010A0000007270123000697041601092576788590208QRIBFTTA53037045405100005802VN62150811Chuyen tien630453E6')
})

test('VietQR accepts an additional data template of exactly 99 characters', () => {
  const purpose = 'x'.repeat(95)
  const qrPay = QRPay.initVietQR({ ...bankAccount, purpose })

  expect(qrPay.build()).toContain(`62990895${purpose}6304`)
})

test.each([
  { options: { purpose: 'x'.repeat(96) }, fieldId: '62' },
  { options: { purpose: 'x'.repeat(100) }, fieldId: '08' },
  { options: { amount: '1'.repeat(100) }, fieldId: '54' },
  { options: { bankNumber: '1'.repeat(56) }, fieldId: '38' },
])('VietQR reports overflow in field $fieldId', ({ options, fieldId }) => {
  const qrPay = QRPay.initVietQR({ ...bankAccount, ...options })
  const build = () => qrPay.build()

  expect(build).toThrow(QRPayRangeError)
  expect(build).toThrow(expect.objectContaining({ fieldId }))
})

test('VietQR checks the combined length of additional data fields', () => {
  const qrPay = QRPay.initVietQR(bankAccount)
  qrPay.additionalData = {
    billNumber: 'b'.repeat(25),
    mobileNumber: '1'.repeat(25),
    reference: 'r'.repeat(25),
    purpose: 'x'.repeat(8),
  }

  expect(qrPay.build()).toContain('6299')
  qrPay.additionalData.purpose += 'x'
  expect(() => qrPay.build()).toThrow(expect.objectContaining({ fieldId: '62' }))
})

test('VNPayQR', () => {
  const qrPay = QRPay.initVNPayQR({
    merchantId: '0102154778',
    merchantName: 'TUGIACOMPANY',
    store: 'TU GIA COMPUTER',
    terminal: 'TUGIACO1',
  })
  const content = qrPay.build()
  expect(content).toBe('00020101021126280010A0000007750110010215477853037045802VN5912TUGIACOMPANY62310315TU GIA COMPUTER0708TUGIACO16304DF44')
})

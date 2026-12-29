import { QRPay } from '../src'

const withCRC = (body: string): string => {
  const content = `${body}6304`
  return content + QRPay.genCRCCode(content)
}

describe('Malformed input', () => {
  test('Non-numeric length in additional data marks QR invalid instead of throwing', () => {
    const qrPay = new QRPay(withCRC('000201' + '6208' + '01zzAAAA'))
    expect(qrPay.isValid).toBe(false)
  })

  test('Non-numeric length in provider info marks QR invalid instead of throwing', () => {
    const qrPay = new QRPay(withCRC('000201' + '3808' + '00zzAAAA'))
    expect(qrPay.isValid).toBe(false)
  })

  test('Non-numeric length in VietQR consumer data marks QR invalid instead of throwing', () => {
    const consumer = '00zzAAAA'
    const provider = '0010A000000727' + '0108' + consumer
    const qrPay = new QRPay(withCRC('000201' + `38${provider.length}` + provider))
    expect(qrPay.isValid).toBe(false)
  })

  test('Non-numeric length at root marks QR invalid', () => {
    const qrPay = new QRPay(withCRC('000201' + '59zzAAAA'))
    expect(qrPay.isValid).toBe(false)
  })

  test('Content longer than a QR code can hold is invalid instead of overflowing the stack', () => {
    const qrPay = new QRPay(withCRC('000201' + '5901A'.repeat(200000)))
    expect(qrPay.isValid).toBe(false)
  })

  test('Maximum-size content with the smallest possible fields does not overflow the stack', () => {
    const content = withCRC('000201' + '5900'.repeat(1768))
    expect(content.length).toBe(7086)
    expect(new QRPay(content).isValid).toBe(true)
    expect(new QRPay(withCRC('000201' + '5900'.repeat(1769))).isValid).toBe(false)
  })

  test('Negative length in a nested field marks QR invalid', () => {
    const qrPay = new QRPay(withCRC('000201' + '6208' + '01-1AAAA'))
    expect(qrPay.isValid).toBe(false)
  })

  test('Well-formed QR is still valid', () => {
    const qrPay = new QRPay(withCRC('000201' + '6207' + '0803abc'))
    expect(qrPay.isValid).toBe(true)
    expect(qrPay.additionalData.purpose).toBe('abc')
  })
})

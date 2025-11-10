const qr = require('qrcode-terminal');

console.log('\n📱 Scan this QR code with your mobile device:\n');
qr.generate('http://192.168.56.1:3000/', {small: true});
console.log('\nOr use this URL: http://192.168.56.1:3000/\n');
console.log('Alternative URL: http://10.249.212.84:3000/\n');

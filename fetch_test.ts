import fs from 'fs';

async function test() {
    try {
        const response = await fetch('https://pyth-lazer.dourolabs.app/v1/latest_price', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer FcMveoAwP8eiEjtB1HodmBdzD9ALPvG3V4HWqaz9XBLQ',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            "channel": "real_time",
            "formats": ["evm"],
            "properties": ["price"],
            "symbols": ["Equity.US.QQQ/USD"],
            "parsed": true,
            "jsonBinaryEncoding": "hex"
          })
        });
        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch(e) {
        console.error(e);
    }
}
test();

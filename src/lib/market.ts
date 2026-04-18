import { useState, useEffect, useRef } from 'react';

export interface MarketDataPoint {
  time: string;
  price: number;
}

export function useNasdaqRealtime() {
  const [currentPrice, setCurrentPrice] = useState<number | null>(null);
  const [history, setHistory] = useState<MarketDataPoint[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const basePriceRef = useRef<number>(500.00); // 纳指初始基准估计

  // 初始化假定历史数据（使得图表初始不空）
  useEffect(() => {
    const initialData: MarketDataPoint[] = [];
    let p = 490.0;
    const now = new Date();
    for(let i = 60; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 5000);
      p = p + (Math.random() - 0.45) * 0.5;
      basePriceRef.current = p;
      initialData.push({
        time: t.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        price: parseFloat(p.toFixed(2))
      });
    }
    setHistory(initialData);
  }, []);

  useEffect(() => {
    let intervalId: any;

    const fetchPrice = async () => {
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
            "properties": ["price", "exponent"],
            "symbols": ["Equity.US.QQQ/USD"],
            "parsed": true,
            "jsonBinaryEncoding": "hex"
          })
        });

        if (!response.ok) {
           throw new Error('Network format error or CORS');
        }

        const data = await response.json();
        let newPrice: number | null = null;
        
        try {
            // Directly parse the Pyth Lazer standard format for parsed Feeds
            if (data?.parsed?.priceFeeds && data.parsed.priceFeeds.length > 0) {
                const feed = data.parsed.priceFeeds[0];
                if (feed.price !== undefined && feed.exponent !== undefined) {
                    newPrice = Number(feed.price) * Math.pow(10, Number(feed.exponent));
                }
            }
        } catch(e) {}

        if (newPrice && !isNaN(newPrice)) {
          updateChart(newPrice);
          setIsLive(true);
          setError(null);
        } else {
          throw new Error('Fallback to mock');
        }

      } catch (err) {
        setIsLive(false);
        setError("Lazer API Error or CORS - USING SIMULATION");
        const drift = (Math.random() - 0.48) * 0.4;
        basePriceRef.current += drift;
        updateChart(basePriceRef.current);
      }
    };

    const updateChart = (p: number) => {
        setCurrentPrice(p);
        setHistory(prev => {
            const next = [...prev];
            if(next.length > 50) next.shift();
            const now = new Date();
            next.push({
                time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                price: parseFloat(p.toFixed(2)) // Chart data relies on neat numbers
            });
            return next;
        });
    };

    fetchPrice(); // 初始拉取
    intervalId = setInterval(fetchPrice, 3000); // 3秒长轮询

    return () => clearInterval(intervalId);
  }, []);

  return { currentPrice, history, isLive, error };
}

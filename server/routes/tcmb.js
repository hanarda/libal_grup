import express from 'express';
import axios from 'axios';
import xml2js from 'xml2js';

const router = express.Router();

// Simple in-memory cache (10 minutes TTL)
let cache = { data: null, ts: 0 };
const TTL_MS = 10 * 60 * 1000; // 10 minutes

router.get('/rates', async (req, res) => {
  try {
    const now = Date.now();
    if (cache.data && (now - cache.ts) < TTL_MS) {
      return res.json(cache.data);
    }
    const response = await axios.get('https://www.tcmb.gov.tr/kurlar/today.xml');
    xml2js.parseString(response.data, (err, result) => {
      if (err) return res.status(500).json({ error: 'XML parse error' });
      const currencies = result.Tarih_Date.Currency;
      const getRate = (code) => {
        const cur = currencies.find(c => c.$.CurrencyCode === code);
        return cur ? cur.BanknoteSelling[0].replace(',', '.') : '';
      };
      const payload = {
        EUR: getRate('EUR'),
        USD: getRate('USD'),
        GBP: getRate('GBP'),
      };
      cache = { data: payload, ts: Date.now() };
      res.json(payload);
    });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch rates' });
  }
});

export default router;
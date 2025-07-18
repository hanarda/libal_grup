import express from 'express';
import axios from 'axios';
import xml2js from 'xml2js';

const router = express.Router();

router.get('/rates', async (req, res) => {
  try {
    const response = await axios.get('https://www.tcmb.gov.tr/kurlar/today.xml');
    xml2js.parseString(response.data, (err, result) => {
      if (err) return res.status(500).json({ error: 'XML parse error' });
      const currencies = result.Tarih_Date.Currency;
      const getRate = (code) => {
        const cur = currencies.find(c => c.$.CurrencyCode === code);
        return cur ? cur.BanknoteSelling[0].replace(',', '.') : '';
      };
      res.json({
        EUR: getRate('EUR'),
        USD: getRate('USD'),
        GBP: getRate('GBP'),
      });
    });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch rates' });
  }
});

export default router; 
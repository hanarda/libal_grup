import React, { useEffect, useState } from 'react';
import { calcTalasAgirlik, calcPieceUnitWeight, calcWasteWeightWith1Percent, calcGrossAmount, calcNetAmount, normalizeSpecificWeight, calcSectionUnitWeightCircular, calcSectionUnitWeightSquare, calcSectionUnitWeightFlatBar, calcSectionUnitWeightPipe } from '../utils/extraMaterialCalculations';
import Modal from '../Modal';
import styles from '../OrderMailManagement.module.css';
import { FiDownload, FiXCircle, FiSave, FiEdit } from 'react-icons/fi';
import axios from 'axios';
import { toast } from 'react-toastify';

function ExtraMaterialInfoModal({
  isOpen,
  onClose,
  language,
  extraFieldColumns,
  selectedGridMaterialTypeId,
  setSelectedGridMaterialTypeId,
  dynamicProperties,
  setDynamicProperties,
  allExtraFields,
  setAllExtraFields,
  materialTypes,
  showAddMaterialType,
  setShowAddMaterialType,
  newMaterialTypeName,
  setNewMaterialTypeName,
  handleAddMaterialType,
  newPropertyName,
  setNewPropertyName,
  extraFieldsEditMode,
  setExtraFieldsEditMode,
  extraFieldsDraft,
  setExtraFieldsDraft,
  handleQuoteLinkUpload,
  handleExtraFieldsEdit,
  handleExtraFieldsSave,
  selectedItemQuantity,
}) {
  if (!isOpen) return null;

  // Helpers to normalize raw material fields from API
  const getRmId = (rm) => {
    const v = rm?.id ?? rm?.ID ?? rm?.Id;
    return v == null ? null : Number(v);
  };
  const getRmName = (rm) => rm?.rawMaterialName ?? rm?.name ?? rm?.Name ?? '';
  const getRmStd = (rm) => rm?.rawMaterialStandardNO ?? rm?.standardNo ?? rm?.StandardNO ?? '';

  // Helpers for calculations
  const isCircularType = (() => {
    try {
      if (!selectedGridMaterialTypeId || !Array.isArray(materialTypes)) return false;
      const mt = materialTypes.find((m) => String(m.ID || m.Id || m.id) === String(selectedGridMaterialTypeId));
      if (!mt) return false;
      const name = String(mt.Name || mt.name || '').toLocaleLowerCase('tr');
      return name.includes('yuvarlak');
    } catch {
      return false;
    }
  })();

  // Keep computed 'toplamMiktar' (kg) = Item Quantity (pcs) * Piece Unit Weight (kg) * 1.1 / 1000
  useEffect(() => {
    try {
      const qty = parseFloat(selectedItemQuantity);
      const puw = parseFloat(extraFieldsDraft?.pieceUnitWeight);
      if (Number.isFinite(qty) && Number.isFinite(puw) && qty > 0 && puw > 0) {
        const next = ((qty * puw * 1.1) / 1000).toFixed(2);
        setExtraFieldsDraft((prev) => {
          if (!prev) return prev;
          const prevVal = prev.toplamMiktar;
          if (prevVal === next) return prev;
          return { ...prev, toplamMiktar: next };
        });
      }
    } catch (e) {
      // no-op
    }
  }, [selectedItemQuantity, extraFieldsDraft.pieceUnitWeight]);

  // When original material is selected, clear and lock alternative and suggestion fields
  useEffect(() => {
    try {
      const hasOrig = !!extraFieldsDraft?.rawMaterialId;
      if (!hasOrig) return;
      const alt = extraFieldsDraft?.alternatif || '';
      const oneri = extraFieldsDraft?.oneri || '';
      if (alt !== '' || oneri !== '') {
        setExtraFieldsDraft((prev) => ({
          ...prev,
          alternatif: '',
          oneri: '',
        }));
      }
    } catch {
      // no-op
    }
  }, [extraFieldsDraft?.rawMaterialId]);

  

  const findDiameterValue = () => {
    try {
      if (!Array.isArray(allExtraFields)) return undefined;
      const candidates = allExtraFields.filter((c) => c.isDynamic);
      const match = candidates.find((c) => {
        const tr = (c.label?.tr || '').toLocaleLowerCase('tr');
        const en = (c.label?.en || '').toLocaleLowerCase('tr');
        return tr.includes('çap') || tr.includes('cap') || en.includes('diameter') || en.includes('cap');
      });
      if (!match) return undefined;
      const key = match.key;
      const raw = extraFieldsDraft?.[key];
      const num = parseFloat(raw);
      return Number.isFinite(num) ? num : undefined;
    } catch {
      return undefined;
    }
  };

  const isPipeType = (() => {
    try {
      if (!selectedGridMaterialTypeId || !Array.isArray(materialTypes)) return false;
      const mt = materialTypes.find((m) => String(m.ID || m.Id || m.id) === String(selectedGridMaterialTypeId));
      if (!mt) return false;
      const name = String(mt.Name || mt.name || '').toLocaleLowerCase('tr');
      return name.includes('boru');
    } catch {
      return false;
    }
  })();

  const findPipeOuterAndThickness = () => {
    try {
      if (!Array.isArray(allExtraFields)) return [undefined, undefined];
      const candidates = allExtraFields.filter((c) => c.isDynamic);
      let outerKey; let thickKey;
      for (const c of candidates) {
        const tr = (c.label?.tr || '').toLocaleLowerCase('tr');
        const en = (c.label?.en || '').toLocaleLowerCase('tr');
        if (!outerKey && (tr.includes('dış çap') || tr.includes('dis cap') || tr.includes('dışcap') || en.includes('outer diameter') || en.includes('od'))) {
          outerKey = c.key;
        }
        if (!thickKey && (tr.includes('kalınlık') || en.includes('thickness') || en.includes('wall'))) {
          thickKey = c.key;
        }
      }
      const Do = parseFloat(outerKey ? extraFieldsDraft?.[outerKey] : undefined);
      const t = parseFloat(thickKey ? extraFieldsDraft?.[thickKey] : undefined);
      return [Number.isFinite(Do) ? Do : undefined, Number.isFinite(t) ? t : undefined];
    } catch {
      return [undefined, undefined];
    }
  };

  const isFlatBarType = (() => {
    try {
      if (!selectedGridMaterialTypeId || !Array.isArray(materialTypes)) return false;
      const mt = materialTypes.find((m) => String(m.ID || m.Id || m.id) === String(selectedGridMaterialTypeId));
      if (!mt) return false;
      const name = String(mt.Name || mt.name || '').toLocaleLowerCase('tr');
      return name.includes('lama');
    } catch {
      return false;
    }
  })();

  const findFlatEdgesValues = () => {
    try {
      if (!Array.isArray(allExtraFields)) return [undefined, undefined];
      const candidates = allExtraFields.filter((c) => c.isDynamic);
      // Prefer labels that include '1.' or '2.' with 'kenar'; fall back to first two that include kenar/edge/side
      const scored = candidates.map((c) => {
        const tr = (c.label?.tr || '').toLocaleLowerCase('tr');
        const en = (c.label?.en || '').toLocaleLowerCase('tr');
        let score = 0;
        if (tr.includes('kenar') || en.includes('edge') || en.includes('side')) score += 2;
        if (tr.includes('1.') || tr.includes('birinci') || en.includes('1st') || en.includes('first')) score += 1;
        if (tr.includes('2.') || tr.includes('ikinci') || en.includes('2nd') || en.includes('second')) score += 1;
        if (tr.includes('genişlik') || en.includes('width')) score += 1;
        if (tr.includes('kalınlık') || en.includes('thickness')) score += 1;
        return { c, score };
      });
      const sorted = scored
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((s) => s.c)
        .slice(0, 2);
      if (sorted.length < 2) {
        // fallback: any two dynamic fields
        const fallback = candidates.slice(0, 2);
        if (fallback.length < 2) return [undefined, undefined];
        const v1 = parseFloat(extraFieldsDraft?.[fallback[0].key]);
        const v2 = parseFloat(extraFieldsDraft?.[fallback[1].key]);
        return [Number.isFinite(v1) ? v1 : undefined, Number.isFinite(v2) ? v2 : undefined];
      }
      const v1 = parseFloat(extraFieldsDraft?.[sorted[0].key]);
      const v2 = parseFloat(extraFieldsDraft?.[sorted[1].key]);
      return [Number.isFinite(v1) ? v1 : undefined, Number.isFinite(v2) ? v2 : undefined];
    } catch {
      return [undefined, undefined];
    }
  };

  const isSquareType = (() => {
    try {
      if (!selectedGridMaterialTypeId || !Array.isArray(materialTypes)) return false;
      const mt = materialTypes.find((m) => String(m.ID || m.Id || m.id) === String(selectedGridMaterialTypeId));
      if (!mt) return false;
      const name = String(mt.Name || mt.name || '').toLocaleLowerCase('tr');
      return name.includes('kare');
    } catch {
      return false;
    }
  })();

  const findSquareEdgeValue = () => {
    try {
      if (!Array.isArray(allExtraFields)) return undefined;
      const candidates = allExtraFields.filter((c) => c.isDynamic);
      const match = candidates.find((c) => {
        const tr = (c.label?.tr || '').toLocaleLowerCase('tr');
        const en = (c.label?.en || '').toLocaleLowerCase('tr');
        return tr.includes('kenar') || en.includes('edge') || en.includes('side');
      });
      if (!match) return undefined;
      const key = match.key;
      const raw = extraFieldsDraft?.[key];
      const num = parseFloat(raw);
      return Number.isFinite(num) ? num : undefined;
    } catch {
      return undefined;
    }
  };

  // Ham Malzeme dropdown verileri
  const [rawMaterials, setRawMaterials] = useState([]);
  const [rawMatLoading, setRawMatLoading] = useState(false);
  const [rawMatError, setRawMatError] = useState('');

  // Modal açılınca aktif ham malzemeleri yükle (ilk 100)
  useEffect(() => {
    const fetchRawMaterials = async () => {
      try {
        setRawMatLoading(true);
        setRawMatError('');
        const res = await axios.get('/api/order-mail-management/raw-materials?activeOnly=true&top=10000');
        setRawMaterials(res.data || []);
      } catch (err) {
        console.error('RawMaterials fetch error:', err);
        setRawMatError(language === 'tr' ? 'Ham malzeme listesi yüklenemedi' : 'Failed to load raw materials');
      } finally {
        setRawMatLoading(false);
      }
    };
    if (isOpen) fetchRawMaterials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Auto-set Specific Weight (Özgül Ağırlık) based on selected material
  // Priority: Original Material (rawMaterialId) > Alternative (by name)
  useEffect(() => {
    try {
      let nextWeight = '';
      if (extraFieldsDraft?.rawMaterialId) {
        const sel = rawMaterials?.find((r) => getRmId(r) === extraFieldsDraft.rawMaterialId);
        if (sel && sel.specificWeight != null) nextWeight = String(Number(sel.specificWeight) * 1000);
      } else if (extraFieldsDraft?.alternatif) {
        const selAlt = rawMaterials?.find((r) => getRmName(r) === extraFieldsDraft.alternatif);
        if (selAlt && selAlt.specificWeight != null) nextWeight = String(Number(selAlt.specificWeight) * 1000);
      }
      setExtraFieldsDraft((prev) => {
        if (!prev) return prev;
        const prevVal = prev.agirlik ?? '';
        if (prevVal === nextWeight) return prev;
        return { ...prev, agirlik: nextWeight };
      });
    } catch {
      // no-op
    }
  }, [extraFieldsDraft?.rawMaterialId, extraFieldsDraft?.alternatif, rawMaterials]);

  // Keep computed 'sectionUnitWeight' inside extraFieldsDraft so it persists on save
  useEffect(() => {
    try {
      const key = 'sectionUnitWeight';
      let next = '';
      // User inputs specific weight typically in g/cm³; convert to g/mm³ for geometry
      const spw = normalizeSpecificWeight(extraFieldsDraft?.agirlik, 'g_per_cm3');

      if (isCircularType) {
        const d = findDiameterValue();
        const res = calcSectionUnitWeightCircular(d, spw);
        if (res !== null && res !== undefined) next = res;
      } else if (isPipeType) {
        const [Do, t] = findPipeOuterAndThickness();
        const res = calcSectionUnitWeightPipe(Do, t, spw);
        if (res !== null && res !== undefined) next = res;
      } else if (isSquareType) {
        const edge = findSquareEdgeValue();
        const res = calcSectionUnitWeightSquare(edge, spw);
        if (res !== null && res !== undefined) next = res;
      } else if (isFlatBarType) {
        const [e1, e2] = findFlatEdgesValues();
        const res = calcSectionUnitWeightFlatBar(e1, e2, spw);
        if (res !== null && res !== undefined) next = res;
      }

      const current = extraFieldsDraft?.[key];
      // Only update if value actually changed (avoid loops)
      const toStr = (v) => (v === null || v === undefined ? '' : String(v));
      if (toStr(current) !== toStr(next)) {
        setExtraFieldsDraft((prev) => ({ ...prev, [key]: next }));
      }
    } catch (e) {
      // no-op
    }
    // Depend on full draft and material type id; helpers read labels/keys internally
  }, [extraFieldsDraft, selectedGridMaterialTypeId, isCircularType, isPipeType, isSquareType, isFlatBarType]);

  // Keep computed 'pieceUnitWeight' (g) via shared util
  useEffect(() => {
    try {
      const next = calcPieceUnitWeight(extraFieldsDraft?.sectionUnitWeight, extraFieldsDraft?.hamBoyu);
      if (next !== null && next !== undefined) {
        const current = extraFieldsDraft?.pieceUnitWeight;
        if (String(current) !== String(next)) {
          setExtraFieldsDraft((prev) => ({ ...prev, pieceUnitWeight: next }));
        }
      }
    } catch (e) {
      // no-op
    }
  }, [extraFieldsDraft.sectionUnitWeight, extraFieldsDraft.hamBoyu]);

  // Keep computed 'wasteWeightWith1Percent' (g) via shared util
  useEffect(() => {
    try {
      const next = calcWasteWeightWith1Percent(extraFieldsDraft?.sectionUnitWeight, extraFieldsDraft?.parcaAdet);
      if (next !== null && next !== undefined) {
        const current = extraFieldsDraft?.wasteWeightWith1Percent;
        if (String(current) !== String(next)) {
          setExtraFieldsDraft((prev) => ({ ...prev, wasteWeightWith1Percent: next }));
        }
      }
    } catch (e) {
      // no-op
    }
  }, [extraFieldsDraft.sectionUnitWeight, extraFieldsDraft.parcaAdet]);

  // Keep computed 'talasAgirlik' (g) via shared utils
  useEffect(() => {
    try {
      const next = calcTalasAgirlik(extraFieldsDraft?.pieceUnitWeight, extraFieldsDraft?.islenmisAgirlik);
      if (next !== null && next !== undefined) {
        const current = extraFieldsDraft?.talasAgirlik;
        if (String(current) !== String(next)) {
          setExtraFieldsDraft((prev) => ({ ...prev, talasAgirlik: next }));
        }
      }
    } catch (e) {
      // no-op
    }
  }, [extraFieldsDraft.pieceUnitWeight, extraFieldsDraft.islenmisAgirlik]);

  // Keep computed 'hamTutar' via shared util (uses Section Unit Weight per Excel formula)
  useEffect(() => {
    try {
      const next = calcGrossAmount(
        extraFieldsDraft?.fiyat, // fiyat per kg
        extraFieldsDraft?.sectionUnitWeight, // g/mm
        extraFieldsDraft?.parcaAdet // adet
      );
      if (next !== null && next !== undefined) {
        const current = extraFieldsDraft?.hamTutar;
        if (String(current) !== String(next)) {
          setExtraFieldsDraft((prev) => ({ ...prev, hamTutar: next }));
        }
      }
    } catch (e) {
      // no-op
    }
  }, [extraFieldsDraft.fiyat, extraFieldsDraft.sectionUnitWeight, extraFieldsDraft.parcaAdet]);

  // Keep computed 'netTutar' via shared util (Excel formülü)
  useEffect(() => {
    try {
      const perPieceChipG = parseFloat(extraFieldsDraft?.talasAgirlik);
      const adetVal = parseFloat(extraFieldsDraft?.parcaAdet);
      const totalChipG = (Number.isFinite(perPieceChipG) && Number.isFinite(adetVal)) ? (perPieceChipG * adetVal) : undefined;
      const next = calcNetAmount(
        extraFieldsDraft?.hamTutar,
        // chipSalePrice is expected as currency per kg
        extraFieldsDraft?.chipSalePrice,
        totalChipG
      );
      if (next !== null && next !== undefined) {
        const current = extraFieldsDraft?.netTutar;
        if (String(current) !== String(next)) {
          setExtraFieldsDraft((prev) => ({ ...prev, netTutar: next }));
        }
      }
    } catch (e) {
      // no-op
    }
  }, [extraFieldsDraft.hamTutar, extraFieldsDraft.talasAgirlik, extraFieldsDraft.parcaAdet, extraFieldsDraft.chipSalePrice]);

 

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={language === 'tr' ? 'Ek Malzeme Bilgileri' : 'Extra Material Info'}
      width={1200}
      zIndex={6000}
    >
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          minHeight: 0,
          height: '100%',
          padding: '12px 24px 0 24px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
          scrollbarWidth: 'thin',
          scrollbarColor: '#3b82f6 #e0e7ef',
        }}
      >
        <div
          style={{
            marginTop: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: 16,
            padding: '20px 24px 16px 24px',
            width: '100%',
            boxShadow: '0 8px 32px rgba(30,41,59,0.12), 0 2px 8px rgba(30,41,59,0.08)',
            border: '1px solid rgba(226,232,240,0.8)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            alignItems: 'stretch',
            minWidth: 0,
            backdropFilter: 'blur(10px)',
          }}
        >
          {/* Header Section */}
          <div
            style={{
              textAlign: 'center',
              marginBottom: 4,
              padding: '0 0 12px 0',
              borderBottom: '2px solid #e2e8f0',
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 800,
                color: '#1e293b',
                letterSpacing: '-0.025em',
              }}
            >
              {language === 'tr' ? 'Malzeme Özellikleri' : 'Material Properties'}
            </h3>
            <p
              style={{
                margin: '4px 0 0 0',
                fontSize: 13,
                color: '#64748b',
                fontWeight: 500,
              }}
            >
              {language === 'tr'
                ? 'Kesit tipini seçin ve özelliklerini yönetin'
                : 'Select section type and manage its properties'}
            </p>
          </div>

          {/* Kesit Tipi ve Property Add - Tablonun üstünde */}
          <div
            style={{
              marginBottom: 20,
              background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
              borderRadius: 12,
              padding: '16px 20px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 8px rgba(30,41,59,0.06)',
            }}
          >
            <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
              {/* Kesit Tipi */}
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontWeight: 700,
                    color: '#1e293b',
                    fontSize: 16,
                    marginBottom: 12,
                    letterSpacing: 0.2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      width: 4,
                      height: 20,
                      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                      borderRadius: 2,
                    }}
                  ></div>
                  {language === 'tr' ? 'Kesit Tipi' : 'Section Type'}
                </label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                    <select
                      value={selectedGridMaterialTypeId}
                      onChange={async (e) => {
                        const newMaterialTypeId = e.target.value;
                        setSelectedGridMaterialTypeId(newMaterialTypeId);

                        // Kesit tipi seçildiğinde dinamik özellikleri yükle
                        if (newMaterialTypeId) {
                          try {
                            const res = await axios.get(`/api/material-properties/${newMaterialTypeId}`);
                            const properties = res.data || [];
                            setDynamicProperties(properties);

                            // Dinamik özellikleri allExtraFields'e ekle (çekme tipinden önce)
                            const newDynamicFields = properties.map((prop, index) => ({
                              key: `dynamic_${prop.id}`,
                              label: { tr: prop.measureName, en: prop.measureName },
                              type: 'text',
                              isDynamic: true,
                              idx: index,
                              id: prop.id,
                            }));

                            // Mevcut dinamik alanları kaldır ve yenilerini ekle
                            setAllExtraFields((prev) => {
                              const withoutDynamic = prev.filter((col) => !col.isDynamic);
                              return [...withoutDynamic, ...newDynamicFields];
                            });
                          } catch (error) {
                            console.error('Error loading material properties:', error);
                          }
                        } else {
                          // Kesit tipi seçilmediğinde dinamik alanları temizle
                          setDynamicProperties([]);
                          setAllExtraFields((prev) => prev.filter((col) => !col.isDynamic));
                        }
                      }}
                      style={{
                        borderRadius: 12,
                        border: '2px solid #e2e8f0',
                        padding: '12px 16px',
                        fontSize: 15,
                        background: '#ffffff',
                        color: '#1e293b',
                        outline: 'none',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 4px rgba(30,41,59,0.04)',
                        minWidth: 200,
                        cursor: 'pointer',
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                      onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                    >
                      <option value="">{language === 'tr' ? 'Kesit tipini seçiniz...' : 'Select section type...'}</option>
                      {materialTypes.map((mt) => (
                        <option key={mt.Id} value={mt.Id}>
                          {mt.Name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddMaterialType((v) => !v)}
                      disabled={!extraFieldsEditMode}
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 12,
                        padding: '12px 16px',
                        fontWeight: 700,
                        fontSize: 16,
                        cursor: extraFieldsEditMode ? 'pointer' : 'not-allowed',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 8px rgba(59,130,246,0.3)',
                        minWidth: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onMouseEnter={(e) =>
                        extraFieldsEditMode &&
                        ((e.target.style.transform = 'translateY(-2px)'),
                        (e.target.style.boxShadow = '0 4px 12px rgba(59,130,246,0.4)'))
                      }
                      onMouseLeave={(e) =>
                        extraFieldsEditMode &&
                        ((e.target.style.transform = 'translateY(0)'),
                        (e.target.style.boxShadow = '0 2px 8px rgba(59,130,246,0.3)'))
                      }
                    >
                      +
                    </button>
                  </div>
                  {showAddMaterialType && (
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        marginTop: 12,
                        padding: '16px',
                        background: '#ffffff',
                        borderRadius: 12,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 2px 8px rgba(30,41,59,0.08)',
                      }}
                    >
                      <input
                        type="text"
                        value={newMaterialTypeName}
                        onChange={(e) => setNewMaterialTypeName(e.target.value)}
                        placeholder={language === 'tr' ? 'Yeni madde cinsi...' : 'New material type...'}
                        style={{
                          borderRadius: 8,
                          border: '1px solid #d1d5db',
                          padding: '10px 14px',
                          fontSize: 15,
                          background: '#ffffff',
                          color: '#1e293b',
                          outline: 'none',
                          minWidth: 200,
                          flex: 1,
                          transition: 'border 0.3s ease',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                        onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
                      />
                      <button
                        type="button"
                        onClick={handleAddMaterialType}
                        style={{
                          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                          color: '#fff',
                          minWidth: 80,
                          padding: '10px 18px',
                          fontWeight: 700,
                          fontSize: 15,
                          border: 'none',
                          borderRadius: 8,
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          boxShadow: '0 2px 8px rgba(34,197,94,0.3)',
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-1px)';
                          e.target.style.boxShadow = '0 4px 12px rgba(34,197,94,0.4)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 2px 8px rgba(34,197,94,0.3)';
                        }}
                      >
                        {language === 'tr' ? 'Ekle' : 'Add'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Property Add - Kesit Tipi'nin yanında */}
              <div style={{ flex: 1 }}>
                <label
                  style={{
                    fontWeight: 700,
                    color: '#1e293b',
                    fontSize: 16,
                    marginBottom: 12,
                    letterSpacing: 0.2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  {language === 'tr' ? 'Yeni Özellik Ekle' : 'Add New Property'}
                </label>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                    <input
                      type="text"
                      value={newPropertyName}
                      onChange={(e) => setNewPropertyName(e.target.value)}
                      placeholder={language === 'tr' ? 'Özellik adı...' : 'Property name...'}
                      style={{
                        borderRadius: 12,
                        border: '2px solid #e2e8f0',
                        padding: '12px 16px',
                        fontSize: 15,
                        background: '#ffffff',
                        color: '#1e293b',
                        outline: 'none',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 4px rgba(30,41,59,0.04)',
                        flex: 1,
                        minWidth: 200,
                      }}
                      onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                      onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
                      onKeyDown={async (e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (!selectedGridMaterialTypeId) {
                            toast.error(
                              language === 'tr'
                                ? 'Kesit tipi seçilmeden özellik girilemez!'
                                : 'Cannot add property without selecting section type!',
                              {
                                position: 'top-right',
                                autoClose: 3000,
                                theme: 'colored',
                              }
                            );
                            return;
                          }
                          if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                            await axios.post('/api/material-properties', {
                              materialTypeId: selectedGridMaterialTypeId,
                              measureName: newPropertyName.trim(),
                            });
                            const res = await axios.get(`/api/material-properties/${selectedGridMaterialTypeId}`);
                            setDynamicProperties(res.data || []);
                            setNewPropertyName('');
                          }
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        if (!selectedGridMaterialTypeId) {
                          toast.error(
                            language === 'tr'
                              ? 'Kesit tipi seçilmeden özellik girilemez!'
                              : 'Cannot add property without selecting section type!',
                            {
                              position: 'top-right',
                              autoClose: 3000,
                              theme: 'colored',
                            }
                          );
                          return;
                        }
                        if (newPropertyName.trim() && selectedGridMaterialTypeId) {
                          await axios.post('/api/material-properties', {
                            materialTypeId: selectedGridMaterialTypeId,
                            measureName: newPropertyName.trim(),
                          });
                          const res = await axios.get(`/api/material-properties/${selectedGridMaterialTypeId}`);
                          setDynamicProperties(res.data || []);
                          setNewPropertyName('');
                        }
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 12,
                        padding: '12px 20px',
                        fontWeight: 700,
                        fontSize: 15,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 8px rgba(59,130,246,0.3)',
                        minWidth: 100,
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 4px 12px rgba(59,130,246,0.4)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 2px 8px rgba(59,130,246,0.3)';
                      }}
                    >
                      {language === 'tr' ? 'Ekle' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Yatay scroll'lu tablo */}
          <div
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              borderRadius: 16,
              border: '1px solid #e2e8f0',
              overflowX: 'auto',
              boxShadow: '0 4px 16px rgba(30,41,59,0.08), 0 2px 4px rgba(30,41,59,0.06)',
              maxWidth: '100%',
              paddingBottom: 20,
              position: 'relative',
            }}
          >
            {/* Tablo Başlığı */}
            <div
              style={{
                padding: '12px 20px 12px 20px',
                borderBottom: '2px solid #e2e8f0',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16,
              }}
            >
              <h4
                style={{
                  margin: 0,
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#1e293b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {language === 'tr' ? 'Malzeme Özellikleri Tablosu' : 'Material Properties Table'}
              </h4>
              <p
                style={{
                  margin: '2px 0 0 0',
                  fontSize: 12,
                  color: '#64748b',
                  fontWeight: 500,
                }}
              >
                {language === 'tr'
                  ? 'Tüm malzeme özelliklerini tek satırda görüntüleyin'
                  : 'View all material properties in a single row'}
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                overflowX: 'auto',
                borderRadius: 16,
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 16px rgba(30,41,59,0.08), 0 2px 4px rgba(30,41,59,0.06)',
              }}
            >
              <table
                style={{
                  minWidth: 1000,
                  borderCollapse: 'collapse',
                  fontSize: 13,
                  width: '100%',
                }}
              >
                <thead>
                  <tr>
                    {/* Başlıklar */}
                    {[
                      { key: 'orjMalz', label: extraFieldColumns[0].label[language], desc: language === 'tr' ? 'Siparişte istenen orijinal malzeme türünü giriniz.' : 'Enter the original material type requested in the order.' },
                      { key: 'islem', label: extraFieldColumns[1].label[language], desc: language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem gereksinimlerini belirtiniz.' : 'Specify special conditions or heat treatment requirements for the material.' },
                      { key: 'alternatif', label: extraFieldColumns[2].label[language], desc: language === 'tr' ? 'Varsa önerilen alternatif malzeme türünü giriniz.' : 'Enter the recommended alternative material type, if any.' },
                      { key: 'oneri', label: extraFieldColumns[3].label[language], desc: language === 'tr' ? 'Alternatif malzeme için ek şartları belirtiniz.' : 'Specify additional conditions for the alternative material.' },
                      { key: 'originalSection', label: language === 'tr' ? 'Orijinal Kesit' : 'Original Section', desc: language === 'tr' ? 'Orijinal kesiti giriniz' : 'Enter original section' },
                      { key: 'cekmeTipi', label: language === 'tr' ? 'Çekme Tipi' : 'Draw Type', desc: language === 'tr' ? 'Çekme işlemi tipini belirtiniz' : 'Specify the draw type' },
                      { key: 'agirlik', label: language === 'tr' ? 'Özgül Ağırlık (g/cm³)' : 'Specific Weight (g/cm³)', desc: language === 'tr' ? 'Malzemenin özgül ağırlığını giriniz (g/cm³)' : 'Enter the specific weight (g/cm³)' },
                      // Dinamik özellikler (çekme tipinden sonra):
                      ...allExtraFields.filter((col) => col.isDynamic).map((col) => ({ key: col.key, label: col.label[language], desc: language === 'tr' ? 'Dinamik özellik değeri' : 'Dynamic property value', type: col.type, idx: col.idx })),
                      // Yeni alanlar (hamBoyu sonrasına istenenler taşındı)
                      { key: 'hamBoyu', label: language === 'tr' ? 'Ham Boyu (mm)' : 'Gross Length (mm)', desc: language === 'tr' ? 'Ham boyunu giriniz' : 'Enter the gross length' },
                      { key: 'sectionUnitWeight', label: language === 'tr' ? 'Kesit Birim Ağırlığı (g/mm)' : 'Section Unit Weight (g/mm)', desc: language === 'tr' ? 'Kesit birim ağırlığını giriniz' : 'Enter section unit weight' },
                      { key: 'pieceUnitWeight', label: language === 'tr' ? 'Parça Birim Ağırlığı (g)' : 'Piece Unit Weight (g)', desc: language === 'tr' ? 'Parça birim ağırlığını giriniz' : 'Enter piece unit weight' },
                      { key: 'wasteWeightWith1Percent', label: language === 'tr' ? 'Fireli Ağırlık %1 Paylı (g)' : 'Waste Weight +1% (g)', desc: language === 'tr' ? 'Fireli ağırlığı giriniz' : 'Enter waste weight (1% included)' },
                      { key: 'quantityAt3000mm', label: language === 'tr' ? '3000 mm’deki Adedi (adet)' : 'Qty at 3000mm (pcs)', desc: language === 'tr' ? '3000 mm boydaki adedi giriniz' : 'Enter quantity at 3000mm length' },
                      { key: 'parcaAdet', label: language === 'tr' ? '3000 mm’deki Gerçek Adedi (adet)' : 'Piece Qty (pcs)', desc: language === 'tr' ? 'Parça adedini giriniz' : 'Enter the piece quantity' },
                      { key: 'toplamMiktar', label: language === 'tr' ? 'Toplam Miktar (kg)' : 'Total Qty (kg)', desc: language === 'tr' ? 'Toplam miktarı giriniz' : 'Enter the total quantity' },
                      { key: 'kurTuru', label: language === 'tr' ? 'Kur Türü' : 'Currency', desc: language === 'tr' ? 'Kur türünü seçiniz (TRY/EUR/USD/GBP)' : 'Select currency (TRY/EUR/USD/GBP)' },
                      { key: 'fiyat', label: language === 'tr' ? `Fiyat (${extraFieldsDraft?.kurTuru || 'TRY'})` : `Price (${extraFieldsDraft?.kurTuru || 'TRY'})`, desc: '' },
                      { key: 'teklifLink', label: language === 'tr' ? 'Teklif Linki' : 'Quote Link', desc: language === 'tr' ? 'Teklif linkini giriniz' : 'Enter quote link' },
                      { key: 'chipSalePrice', label: language === 'tr' ? 'Talaş Satış Fiyatı' : 'Chip Sale Price', desc: language === 'tr' ? 'Talaş satış fiyatını giriniz' : 'Enter chip sale price' },
                      { key: 'hacim', label: language === 'tr' ? 'Hacim (mm³)' : 'Volume (mm³)', desc: language === 'tr' ? 'Hacmi giriniz' : 'Enter volume' },
                      { key: 'islenmisAgirlik', label: language === 'tr' ? 'İşlenmiş Ağırlık (g)' : 'Proc. Weight (g)', desc: language === 'tr' ? 'İşlenmiş ağırlığı giriniz' : 'Enter processed weight' },
                      { key: 'talasAgirlik', label: language === 'tr' ? 'Talaş Ağırlığı (g)' : 'Chip Weight (g)', desc: language === 'tr' ? 'Talaş ağırlığını giriniz' : 'Enter chip weight' },
                      { key: 'hamTutar', label: language === 'tr' ? 'Ham Malzeme Tutarı' : 'Gross Amount', desc: language === 'tr' ? 'Ham tutarı giriniz' : 'Enter gross amount' },
                      { key: 'netTutar', label: language === 'tr' ? 'Net Malzeme Tutarı' : 'Net Amount', desc: language === 'tr' ? 'Net tutarı giriniz' : 'Enter net amount' },
                    ].map((col) => (
                      <th
                        key={col.key}
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          borderBottom: '2px solid #e2e8f0',
                          fontWeight: 700,
                          color: '#1e293b',
                          fontSize: 12,
                          minWidth: 140,
                          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                          position: 'sticky',
                          top: 0,
                          zIndex: 10,
                          boxShadow: '0 2px 4px rgba(30,41,59,0.04)',
                        }}
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {/* Inputlar */}
                    {[
                      'orjMalz',
                      'islem',
                      'alternatif',
                      'oneri',
                      'originalSection',
                      'cekmeTipi',
                      'agirlik',
                      // Dinamik özellikler (çekme tipinden sonra):
                      ...allExtraFields.filter((col) => col.isDynamic).map((col) => col.key),
                      // Yeni alanlar
                      'hamBoyu',
                      'sectionUnitWeight',
                      'pieceUnitWeight',
                      'wasteWeightWith1Percent',
                      'quantityAt3000mm',
                      'parcaAdet',
                      'toplamMiktar',
                      'kurTuru',
                      'fiyat',
                      'teklifLink',
                      'chipSalePrice',
                      'hacim',
                      'islenmisAgirlik',
                      'talasAgirlik',
                      'hamTutar',
                      'netTutar',
                    ].map((key) => {
                      // Dinamik mi?
                      const dynCol = allExtraFields.find((col) => col.key === key && col.isDynamic);
                      if (dynCol) {
                        return (
                          <td
                            key={key}
                            style={{
                              padding: '12px 16px',
                              borderBottom: '1px solid #e5e7eb',
                              background: '#ffffff',
                              transition: 'background 0.3s ease',
                              verticalAlign: 'top',
                            }}
                            onMouseEnter={(e) => (e.target.style.background = '#f8fafc')}
                            onMouseLeave={(e) => (e.target.style.background = '#ffffff')}
                          >
                            <input
                              type={dynCol.type === 'number' ? 'number' : 'text'}
                              value={dynamicProperties[dynCol.idx]?.value || ''}
                              disabled={!extraFieldsEditMode}
                              placeholder={dynCol.label[language]}
                              onChange={(e) => {
                                if (!extraFieldsEditMode) return;
                                setExtraFieldsDraft((prev) => ({ ...prev, [key]: e.target.value }));
                                setDynamicProperties((props) =>
                                  props.map((p, idx) => (idx === dynCol.idx ? { ...p, value: e.target.value } : p))
                                );
                              }}
                              style={{
                                width: '100%',
                                height: '32px',
                                borderRadius: 8,
                                border: '1px solid #d1d5db',
                                padding: '8px 10px',
                                // Prevent overlap with number spinner controls
                                paddingRight: dynCol.type === 'number' ? 48 : undefined,
                                fontSize: 12,
                                background: extraFieldsEditMode ? '#ffffff' : '#f3f4f6',
                                color: '#374151',
                                outline: 'none',
                                transition: 'all 0.3s ease',
                                boxShadow: '0 1px 3px rgba(30,41,59,0.04)',
                              }}
                              onFocus={(e) =>
                                extraFieldsEditMode &&
                                ((e.target.style.borderColor = '#3b82f6'),
                                (e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)'))
                              }
                              onBlur={(e) => (e.target.style.borderColor = '#d1d5db')}
                            />
                            <div
                              style={{
                                color: '#6b7280',
                                fontSize: 11,
                                marginTop: 4,
                                fontWeight: 500,
                                lineHeight: 1.3,
                              }}
                            >
                              {language === 'tr' ? 'Dinamik özellik değeri' : 'Dynamic property value'}
                            </div>
                          </td>
                        );
                      }
                      // Sabit alanlar
                      const colMeta = [
                        { key: 'orjMalz', desc: language === 'tr' ? 'Siparişte istenen orijinal malzeme türünü giriniz.' : 'Enter the original material type requested in the order.' },
                        { key: 'islem', desc: language === 'tr' ? 'Malzeme için özel şartlar veya ısıl işlem gereksinimlerini belirtiniz.' : 'Specify special conditions or heat treatment requirements for the material.' },
                        { key: 'alternatif', desc: language === 'tr' ? 'Varsa önerilen alternatif malzeme türünü giriniz.' : 'Enter the recommended alternative material type, if any.' },
                        { key: 'oneri', desc: language === 'tr' ? 'Alternatif malzeme için ek şartları belirtiniz.' : 'Specify additional conditions for the alternative material.' },
                        { key: 'originalSection', desc: language === 'tr' ? 'Orijinal kesiti giriniz' : 'Enter original section' },
                        { key: 'sectionUnitWeight', desc: language === 'tr' ? 'Kesit birim ağırlığını giriniz' : 'Enter section unit weight' },
                        { key: 'pieceUnitWeight', desc: language === 'tr' ? 'Parça birim ağırlığını giriniz' : 'Enter piece unit weight' },
                        { key: 'wasteWeightWith1Percent', desc: language === 'tr' ? 'Fireli ağırlığı giriniz' : 'Enter waste weight (1% included)' },
                        { key: 'quantityAt3000mm', desc: language === 'tr' ? '3000 mm boydaki adedi giriniz' : 'Enter quantity at 3000mm length' },
                        { key: 'chipSalePrice', desc: language === 'tr' ? 'Talaş satış fiyatını giriniz' : 'Enter chip sale price' },
                        { key: 'hamBoyu', desc: language === 'tr' ? 'Ham boyunu giriniz' : 'Enter the gross length' },
                        { key: 'cekmeTipi', desc: language === 'tr' ? 'Çekme işlemi tipini belirtiniz' : 'Specify the draw type' },
                        { key: 'agirlik', desc: language === 'tr' ? 'Malzemenin özgül ağırlığını giriniz' : 'Enter the specific weight of the material' },
                        { key: 'parcaAdet', desc: language === 'tr' ? 'Parça adedini giriniz' : 'Enter the piece quantity' },
                        { key: 'toplamMiktar', desc: language === 'tr' ? 'Toplam miktarı giriniz' : 'Enter the total quantity' },
                        { key: 'kurTuru', desc: language === 'tr' ? 'Kur türünü seçiniz (TRY/EUR/USD/GBP)' : 'Select currency (TRY/EUR/USD/GBP)' },
                        { key: 'teklifLink', desc: language === 'tr' ? 'Teklif linkini giriniz' : 'Enter quote link' },
                        { key: 'hacim', desc: language === 'tr' ? 'Hacmi giriniz' : 'Enter volume' },
                        { key: 'islenmisAgirlik', desc: language === 'tr' ? 'İşlenmiş ağırlığı giriniz' : 'Enter processed weight' },
                        { key: 'talasAgirlik', desc: language === 'tr' ? 'Talaş ağırlığını giriniz' : 'Enter chip weight' },
                        { key: 'hamTutar', desc: language === 'tr' ? 'Ham tutarı giriniz' : 'Enter gross amount' },
                        { key: 'netTutar', desc: language === 'tr' ? 'Net tutarı giriniz' : 'Enter net amount' },
                      ].find((c) => c.key === key);
                      return (
                        <td
                          key={key}
                          style={{
                            padding: '12px 16px',
                            borderBottom: '1px solid #e5e7eb',
                            background: '#ffffff',
                            transition: 'background 0.3s ease',
                            verticalAlign: 'top',
                          }}
                          onMouseEnter={(e) => (e.target.style.background = '#f8fafc')}
                          onMouseLeave={(e) => (e.target.style.background = '#ffffff')}
                        >
                          {key === 'orjMalz' ? (
                            <div>
                              <select
                                disabled={!extraFieldsEditMode || rawMatLoading}
                                value={extraFieldsDraft.rawMaterialId || ''}
                                onChange={(e) => {
                                  if (!extraFieldsEditMode) return;
                                  const selectedId = e.target.value ? parseInt(e.target.value, 10) : '';
                                  const selected = rawMaterials.find((r) => getRmId(r) === selectedId);
                                  setExtraFieldsDraft((prev) => ({
                                    ...prev,
                                    rawMaterialId: selectedId || null,
                                    // Geriye dönük uyumluluk için ismi de dolduralım
                                    orjMalz: selected ? getRmName(selected) : (prev.orjMalz || ''),
                                    // Orj. Malz. seçildiğinde alternatif ve öneri alanlarını sıfırla
                                    alternatif: selected ? '' : (prev.alternatif || ''),
                                    oneri: selected ? '' : (prev.oneri || ''),
                                  }));
                                }}
                                style={{
                                  width: '100%',
                                  height: '32px',
                                  borderRadius: 8,
                                  border: '1px solid #d1d5db',
                                  padding: '6px 10px',
                                  fontSize: 12,
                                  background: extraFieldsEditMode ? '#ffffff' : '#f3f4f6',
                                  color: '#374151',
                                  outline: 'none',
                                  transition: 'all 0.3s ease',
                                  boxShadow: '0 1px 3px rgba(30,41,59,0.04)'
                                }}
                              >
                                <option value="">
                                  {language === 'tr' ? 'Ham malzeme seçin' : 'Select raw material'}
                                </option>
                                {rawMaterials.map((rm) => {
                                  const id = getRmId(rm);
                                  const name = getRmName(rm);
                                  const std = getRmStd(rm);
                                  return (
                                    <option key={id ?? name} value={id ?? ''}>
                                      {name}{std ? ` (${std})` : ''}
                                    </option>
                                  );
                                })}
                              </select>
                              <div
                                style={{
                                  color: '#6b7280',
                                  fontSize: 11,
                                  marginTop: 4,
                                  fontWeight: 500,
                                  lineHeight: 1.3,
                                }}
                              >
                                {language === 'tr'
                                  ? 'Siparişte istenen orijinal malzeme türünü giriniz.'
                                  : 'Enter the original material type requested in the order.'}
                              </div>
                            </div>
                          ) : key === 'alternatif' ? (
                            <div>
                              <select
                                disabled={!extraFieldsEditMode || rawMatLoading || !!extraFieldsDraft?.rawMaterialId}
                                value={(() => {
                                  // match by name if available, otherwise empty
                                  const current = extraFieldsDraft.alternatif || '';
                                  const found = rawMaterials.find((r) => getRmName(r) === current);
                                  return found ? (getRmId(found) ?? '') : '';
                                })()}
                                onChange={(e) => {
                                  if (!extraFieldsEditMode) return;
                                  const selectedId = e.target.value ? parseInt(e.target.value, 10) : '';
                                  const selected = rawMaterials.find((r) => getRmId(r) === selectedId);
                                  setExtraFieldsDraft((prev) => ({
                                    ...prev,
                                    alternatif: selected ? getRmName(selected) : '',
                                  }));
                                }}
                                style={{
                                  width: '100%',
                                  height: '32px',
                                  borderRadius: 8,
                                  border: '1px solid #d1d5db',
                                  padding: '6px 10px',
                                  fontSize: 12,
                                  background: (!extraFieldsEditMode || !!extraFieldsDraft?.rawMaterialId) ? '#f3f4f6' : '#ffffff',
                                  color: '#374151',
                                  outline: 'none',
                                  transition: 'all 0.3s ease',
                                  boxShadow: '0 1px 3px rgba(30,41,59,0.04)'
                                }}
                                title={!!extraFieldsDraft?.rawMaterialId ? (language === 'tr' ? 'Orj. Malz. seçiliyken alternatif girilemez' : 'Alternative cannot be entered when Original Material is selected') : undefined}
                              >
                                <option value="">
                                  {language === 'tr' ? 'Alternatif ham malzeme seçin' : 'Select alternative raw material'}
                                </option>
                                {rawMaterials.map((rm) => (
                                  <option key={rm.id} value={rm.id}>
                                    {rm.rawMaterialName}{rm.rawMaterialStandardNO ? ` (${rm.rawMaterialStandardNO})` : ''}
                                  </option>
                                ))}
                              </select>
                              <div
                                style={{
                                  color: '#6b7280',
                                  fontSize: 11,
                                  marginTop: 4,
                                  fontWeight: 500,
                                  lineHeight: 1.3,
                                }}
                              >
                                {language === 'tr'
                                  ? 'Varsa önerilen alternatif malzeme türünü giriniz.'
                                  : 'Enter the recommended alternative material type, if any.'}
                              </div>
                            </div>
                          ) : key === 'teklifLink' ? (
                            <div>
                              <input
                                type="file"
                                accept=".csv,.xlsx,.xls"
                                disabled={!extraFieldsEditMode}
                                onChange={async (e) => {
                                  if (!extraFieldsEditMode) return;
                                  const file = e.target.files[0];
                                  if (file) {
                                    try {
                                      // Show loading state
                                      setExtraFieldsDraft((prev) => ({
                                        ...prev,
                                        [key]: {
                                          fileName: 'Yükleniyor...',
                                          isLoading: true,
                                        },
                                      }));

                                      // Upload the file
                                      const filePath = await handleQuoteLinkUpload(file);

                                      // Update state with the file path
                                      setExtraFieldsDraft((prev) => ({
                                        ...prev,
                                        [key]: {
                                          fileName: file.name,
                                          filePath: filePath,
                                          lastModified: file.lastModified,
                                          isLoading: false,
                                        },
                                      }));
                                    } catch (error) {
                                      console.error('Error handling file upload:', error);
                                      // Reset the file input on error
                                      e.target.value = '';
                                      setExtraFieldsDraft((prev) => ({
                                        ...prev,
                                        [key]: null,
                                      }));

                                      // Show error message to user
                                      alert(
                                        language === 'tr'
                                          ? 'Dosya yüklenirken bir hata oluştu. Lütfen tekrar deneyin.'
                                          : 'An error occurred while uploading the file. Please try again.'
                                      );
                                    }
                                  }
                                }}
                                style={{ display: 'none' }}
                                id="teklifLinkInput"
                              />
                              <button
                                type="button"
                                onClick={() => document.getElementById('teklifLinkInput').click()}
                                style={{
                                  width: '100%',
                                  padding: '8px 12px',
                                  borderRadius: '8px',
                                  border: '1px dashed #3b82f6',
                                  background: '#f0f9ff',
                                  color: '#0369a1',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '8px',
                                  fontSize: '14px',
                                }}
                              >
                                <FiDownload />
                                {extraFieldsDraft[key]?.fileName || (language === 'tr' ? 'Dosya Yükle' : 'Upload File')}
                              </button>
                              {extraFieldsDraft[key]?.fileName && (
                                <div style={{ marginTop: '4px', fontSize: '12px', color: '#4b5563' }}>
                                  {extraFieldsDraft[key].fileName}
                                </div>
                              )}
                              <div
                                style={{
                                  color: '#6b7280',
                                  fontSize: 11,
                                  marginTop: 4,
                                  fontWeight: 500,
                                  lineHeight: 1.3,
                                }}
                              >
                                {language === 'tr' ? 'Teklif linkini giriniz' : 'Enter quote link'}
                              </div>
                            </div>
                          ) : (
                            <>
                              {key === 'cekmeTipi' ? (
                                <div>
                                  <select
                                    value={extraFieldsDraft[key] || ''}
                                    disabled={!extraFieldsEditMode}
                                    onChange={(e) => {
                                      if (!extraFieldsEditMode) return;
                                      setExtraFieldsDraft((prev) => ({
                                        ...prev,
                                        [key]: e.target.value,
                                      }));
                                    }}
                                  >
                                    <option value="">{language === 'tr' ? 'Seçiniz' : 'Select'}</option>
                                    <option value="Sıcak">{language === 'tr' ? 'Sıcak' : 'Hot'}</option>
                                    <option value="Soğuk">{language === 'tr' ? 'Soğuk' : 'Cold'}</option>
                                  </select>
                                  <div
                                    style={{
                                      color: '#6b7280',
                                      fontSize: 11,
                                      marginTop: 4,
                                      fontWeight: 500,
                                      lineHeight: 1.3,
                                    }}
                                  >
                                    {language === 'tr' ? 'Çekme işlemi tipini belirtiniz' : 'Specify the draw type'}
                                  </div>
                                </div>
                              ) : key === 'kurTuru' ? (
                                <div>
                                  <select
                                    value={extraFieldsDraft.kurTuru || 'TRY'}
                                    disabled={!extraFieldsEditMode}
                                    onChange={(e) => {
                                      if (!extraFieldsEditMode) return;
                                      setExtraFieldsDraft((prev) => ({ ...prev, kurTuru: e.target.value }));
                                    }}
                                  >
                                    <option value="TRY">TRY</option>
                                    <option value="EUR">EUR</option>
                                    <option value="USD">USD</option>
                                    <option value="GBP">GBP</option>
                                  </select>
                                  <div
                                    style={{
                                      color: '#6b7280',
                                      fontSize: 11,
                                      marginTop: 4,
                                      fontWeight: 500,
                                      lineHeight: 1.3,
                                    }}
                                  >
                                    {language === 'tr' ? 'Kur türünü seçiniz (TRY/EUR/USD/GBP)' : 'Select currency (TRY/EUR/USD/GBP)'}
                                  </div>
                                </div>
                              ) : key === 'fiyat' ? (
                                <div>
                                  <div style={{ position: 'relative', height: '32px' }}>
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      value={extraFieldsDraft.fiyat || ''}
                                      disabled={!extraFieldsEditMode}
                                      onChange={(e) => {
                                        if (!extraFieldsEditMode) return;
                                        setExtraFieldsDraft((prev) => ({ ...prev, fiyat: e.target.value }));
                                      }}
                                      style={{
                                        width: '100%',
                                        height: '32px',
                                        borderRadius: 8,
                                        border: '1px solid #d1d5db',
                                        padding: '8px 56px 8px 10px',
                                        fontSize: 12,
                                        background: extraFieldsEditMode ? '#ffffff' : '#f3f4f6',
                                        color: '#374151',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 1px 3px rgba(30,41,59,0.04)',
                                      }}
                                      onFocus={(e) => { if (extraFieldsEditMode) { e.target.style.borderColor = '#3b82f6'; e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)'; } }}
                                      onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = '0 1px 3px rgba(30,41,59,0.04)'; }}
                                      placeholder={''}
                                    />
                                    <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#6b7280', fontSize: 11, fontWeight: 600 }}>
                                      {extraFieldsDraft?.kurTuru || 'TRY'}
                                    </span>
                                  </div>
                                  {colMeta?.desc && (
                                    <div
                                      style={{
                                        color: '#6b7280',
                                        fontSize: 11,
                                        marginTop: 4,
                                        fontWeight: 500,
                                        lineHeight: 1.3,
                                      }}
                                    >
                                      {colMeta.desc}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div>
                                  <div style={{ position: 'relative', height: '32px' }}>
                                    <input
                                      type={(key === 'wasteWeightWith1Percent' || key === 'quantityAt3000mm') ? 'number' : 'text'}
                                      inputMode={(key === 'chipSalePrice' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight') ? 'decimal' : undefined}
                                      value={(() => {
                                        const val = extraFieldsDraft[key];
                                        if (key === 'islenmisAgirlik' || key === 'talasAgirlik') {
                                          if (val === '' || val === null || val === undefined) return '';
                                          const num = parseFloat(val);
                                          return isNaN(num) ? '' : num.toFixed(2);
                                        }
                                        if (key === 'hamTutar') {
                                          if (val === '' || val === null || val === undefined) return '';
                                          const num = parseFloat(val);
                                          return isNaN(num) ? '' : num.toFixed(2);
                                        }
                                        if (key === 'netTutar') {
                                          // kullanıcı manuel girecek; olduğu gibi göster
                                          return val || '';
                                        }
                                        if (key === 'sectionUnitWeight') {
                                          // Circular: (d^2 / 4) * 3.14 * agirlik / 1000
                                          if (isCircularType) {
                                            const d = findDiameterValue();
                                            const spw = parseFloat(extraFieldsDraft?.agirlik);
                                            if (Number.isFinite(d) && Number.isFinite(spw) && d > 0 && spw > 0) {
                                              const result = ((d * d) / 4) * 3.14 * spw / 1000;
                                              return Number.isFinite(result) ? Number(result.toFixed(4)) : '';
                                            }
                                            return '';
                                          }
                                          // Square: (edge^2) * agirlik / 1000
                                          if (isSquareType) {
                                            const edge = findSquareEdgeValue();
                                            const spw = parseFloat(extraFieldsDraft?.agirlik);
                                            if (Number.isFinite(edge) && Number.isFinite(spw) && edge > 0 && spw > 0) {
                                              const result = (edge * edge) * spw / 1000;
                                              return Number.isFinite(result) ? Number(result.toFixed(4)) : '';
                                            }
                                            return '';
                                          }
                                          // Pipe (Boru): ((Do^2 - (Do - 2*t)^2)/4) * 3.14 * agirlik / 1000
                                          if (isPipeType) {
                                            const [Do, t] = findPipeOuterAndThickness();
                                            const spw = parseFloat(extraFieldsDraft?.agirlik);
                                            if (Number.isFinite(Do) && Number.isFinite(t) && Number.isFinite(spw) && Do > 0 && t > 0 && spw > 0 && (Do - 2 * t) > 0) {
                                              const outerArea = (Do * Do);
                                              const innerDia = (Do - 2 * t);
                                              const innerArea = (innerDia * innerDia);
                                              const result = ((outerArea - innerArea) / 4) * 3.14 * spw / 1000;
                                              return Number.isFinite(result) ? Number(result.toFixed(4)) : '';
                                            }
                                            return '';
                                          }
                                          // Flat bar (Lama): edge1 * edge2 * agirlik / 1000
                                          if (isFlatBarType) {
                                            const [e1, e2] = findFlatEdgesValues();
                                            const spw = parseFloat(extraFieldsDraft?.agirlik);
                                            if (Number.isFinite(e1) && Number.isFinite(e2) && Number.isFinite(spw) && e1 > 0 && e2 > 0 && spw > 0) {
                                              const result = (e1 * e2) * spw / 1000;
                                              return Number.isFinite(result) ? Number(result.toFixed(4)) : '';
                                            }
                                            return '';
                                          }
                                          // Other types: keep whatever exists (read-only)
                                          return val || '';
                                        }
                                        if (key === 'quantityAt3000mm') {
                                          const hb = parseFloat(extraFieldsDraft?.hamBoyu);
                                          if (!hb || hb <= 0) return '';
                                          const result = 3000 / hb;
                                          return Number.isFinite(result) ? Math.floor(result) : '';
                                        }
                                        return val || '';
                                      })()}
                                      disabled={key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'toplamMiktar' || key === 'hamTutar' || (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)}
                                      readOnly={(!extraFieldsEditMode) || key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'toplamMiktar' || key === 'hamTutar' || (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)}
                                      onChange={(e) => {
                                        if (!extraFieldsEditMode || key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'hamTutar' || (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)) return;
                                        setExtraFieldsDraft((prev) => ({
                                          ...prev,
                                          [key]: e.target.value,
                                        }));
                                      }}
                                      placeholder={''}
                                      style={{
                                        width: '100%',
                                        height: '32px',
                                        borderRadius: 8,
                                        border: '1px solid #d1d5db',
                                        padding: (() => {
                                          const unit = (key === 'hamBoyu') ? 'mm'
                                            : (key === 'agirlik') ? 'g'
                                            : (key === 'parcaAdet') ? (language === 'tr' ? 'adet' : 'pcs')
                                            : (key === 'quantityAt3000mm') ? (language === 'tr' ? 'adet' : 'pcs')
                                            : (key === 'toplamMiktar') ? 'kg'
                                            : (key === 'chipSalePrice') ? `${extraFieldsDraft?.kurTuru || 'TRY'}/kg`
                                            : (key === 'hacim') ? (language === 'tr' ? 'mm³' : 'mm³')
                                            : (key === 'pieceUnitWeight') ? 'g'
                                            : (key === 'islenmisAgirlik' || key === 'talasAgirlik') ? 'g'
                                            : '';
                                          const isNumber = (key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'quantityAt3000mm' || key === 'chipSalePrice');
                                          return unit ? `8px ${isNumber ? 56 : 36}px 8px 10px` : '8px 10px';
                                        })(),
                                        fontSize: 12,
                                        background:
                                          key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'toplamMiktar' || key === 'hamTutar'
                                            ? '#f3f4f6'
                                            : (extraFieldsEditMode && !(key === 'oneri' && !!extraFieldsDraft?.rawMaterialId))
                                            ? '#ffffff'
                                            : '#f3f4f6',
                                        color:
                                          key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'toplamMiktar'
                                            ? '#6b7280'
                                            : '#374151',
                                        outline: 'none',
                                        transition: 'all 0.3s ease',
                                        boxShadow: '0 1px 3px rgba(30,41,59,0.04)',
                                        cursor:
                                          key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || key === 'toplamMiktar' || (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)
                                            ? 'not-allowed'
                                            : 'text',
                                      }}
                                      onFocus={(e) => {
                                        if (extraFieldsEditMode && key !== 'islenmisAgirlik' && key !== 'talasAgirlik' && key !== 'quantityAt3000mm' && key !== 'sectionUnitWeight' && key !== 'pieceUnitWeight' && key !== 'wasteWeightWith1Percent' && !(key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)) {
                                          e.target.style.borderColor = '#3b82f6';
                                          e.target.style.boxShadow = '0 0 0 3px rgba(59,130,246,0.1)';
                                        }
                                      }}
                                      onBlur={(e) => {
                                        e.target.style.borderColor = '#d1d5db';
                                        e.target.style.boxShadow = '0 1px 3px rgba(30,41,59,0.04)';
                                      }}
                                      onMouseEnter={(e) => {
                                        if (key === 'islenmisAgirlik' || key === 'talasAgirlik' || key === 'quantityAt3000mm' || key === 'sectionUnitWeight' || key === 'pieceUnitWeight' || key === 'wasteWeightWith1Percent' || (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId)) {
                                          e.target.style.cursor = 'not-allowed';
                                        }
                                      }}
                                      title={(() => {
                                        // New: show lock reason for 'oneri' when original material is selected
                                        if (key === 'oneri' && !!extraFieldsDraft?.rawMaterialId) {
                                          return language === 'tr'
                                            ? 'Orj. Malz. seçiliyken ek şartlar girilemez'
                                            : 'Additional conditions cannot be entered when Original Material is selected';
                                        }
                                        // Existing tooltips for auto-calculated fields
                                        if (key === 'quantityAt3000mm') {
                                          return language === 'tr' ? 'Otomatik hesaplanır: 3000 / Ham Boyu' : 'Auto-calculated: 3000 / Raw Length';
                                        }
                                        if (key === 'sectionUnitWeight') {
                                          if (isCircularType) return language === 'tr' ? 'Otomatik (Yuvarlak): (çap^2 / 4) * 3.14 * özgül ağırlık / 1000' : 'Auto (Circular): (diameter^2 / 4) * 3.14 * specific weight / 1000';
                                          if (isPipeType) return language === 'tr' ? 'Otomatik (Boru): ((Dış Çap^2 - (Dış Çap - 2*Kalınlık)^2)/4) * 3.14 * özgül ağırlık / 1000' : 'Auto (Pipe): ((OD^2 - (OD - 2*thickness)^2)/4) * 3.14 * specific weight / 1000';
                                          if (isSquareType) return language === 'tr' ? 'Otomatik (Kare): Kenar * Kenar * özgül ağırlık / 1000' : 'Auto (Square): Edge * Edge * specific weight / 1000';
                                          if (isFlatBarType) return language === 'tr' ? 'Otomatik (Lama): 1.Kenar * 2.Kenar * özgül ağırlık / 1000' : 'Auto (Flat Bar): Edge1 * Edge2 * specific weight / 1000';
                                          return undefined;
                                        }
                                        if (key === 'pieceUnitWeight') {
                                          return language === 'tr' ? 'Otomatik: Kesit Birim Ağırlığı (g/mm) * Ham Boyu (mm)' : 'Auto: Section Unit Weight (g/mm) * Gross Length (mm)';
                                        }
                                        if (key === 'wasteWeightWith1Percent') {
                                          return language === 'tr' ? 'Otomatik: Kesit Birim Ağırlığı (g/mm) * 3 / Parça Adet * 1000' : 'Auto: Section Unit Weight (g/mm) * 3 / Piece Qty * 1000';
                                        }
                                        if (key === 'toplamMiktar') {
                                          return language === 'tr' ? 'Otomatik: Adet * Parça Birim Ağırlığı (g) * 1,1 / 1000' : 'Auto: Quantity * Piece Unit Weight (g) * 1.1 / 1000';
                                        }
                                        return undefined;
                                      })()}
                                      data-desc={colMeta?.desc}
                                    />
                                    {(() => {
                                      const unit = (key === 'hamBoyu') ? 'mm'
                                        : (key === 'agirlik') ? 'g'
                                        : (key === 'sectionUnitWeight') ? 'g/mm'
                                        : (key === 'pieceUnitWeight') ? 'g'
                                        : (key === 'wasteWeightWith1Percent') ? 'g'
                                        : (key === 'parcaAdet') ? (language === 'tr' ? 'adet' : 'pcs')
                                        : (key === 'quantityAt3000mm') ? (language === 'tr' ? 'adet' : 'pcs')
                                        : (key === 'toplamMiktar') ? 'kg'
                                        : (key === 'chipSalePrice') ? `${extraFieldsDraft?.kurTuru || 'TRY'}/kg`
                                        : (key === 'hacim') ? (language === 'tr' ? 'mm³' : 'mm³')
                                        : (key === 'islenmisAgirlik' || key === 'talasAgirlik') ? 'g'
                                        : '';
                                      return unit ? (
                                        <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: '#6b7280', fontSize: 11, fontWeight: 600 }}>
                                          {unit}
                                        </span>
                                      ) : null;
                                    })()}
                                  </div>
                                  {colMeta?.desc && (
                                    <div
                                      style={{
                                        color: '#6b7280',
                                        fontSize: 11,
                                        marginTop: 4,
                                        fontWeight: 500,
                                        lineHeight: 1.3,
                                      }}
                                    >
                                      {colMeta.desc}
                                    </div>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Button group (edit/save/cancel) remains at the bottom as before */}
        <div
          style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'flex-end',
            marginTop: 24,
            padding: '16px 24px',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 8px rgba(30,41,59,0.06)',
          }}
        >
          {!extraFieldsEditMode ? (
            <button
              className={styles.saveButton}
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                color: '#fff',
                fontWeight: 700,
                fontSize: 15,
                width: '140px',
                height: '44px',
                borderRadius: 10,
                padding: '12px 20px',
                margin: 0,
                boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
                border: 'none',
                letterSpacing: 0.3,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(59,130,246,0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(59,130,246,0.3)';
              }}
              onClick={handleExtraFieldsEdit}
            >
              <FiEdit style={{ fontSize: 18 }} /> {language === 'tr' ? 'Düzenle' : 'Edit'}
            </button>
          ) : (
            <>
              <button
                className={styles.saveButton}
                style={{
                  background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 15,
                  width: '140px',
                  height: '44px',
                  borderRadius: 10,
                  padding: '12px 20px',
                  margin: 0,
                  boxShadow: '0 4px 12px rgba(107,114,128,0.3)',
                  border: 'none',
                  letterSpacing: 0.3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(107,114,128,0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(107,114,128,0.3)';
                }}
                onClick={() => {
                  setExtraFieldsEditMode(false);
                }}
              >
                <FiXCircle style={{ fontSize: 18 }} /> {language === 'tr' ? 'Vazgeç' : 'Cancel'}
              </button>
              <button
                className={styles.saveButton}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 15,
                  width: '140px',
                  height: '44px',
                  borderRadius: 10,
                  padding: '12px 20px',
                  margin: 0,
                  boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
                  border: 'none',
                  letterSpacing: 0.3,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 16px rgba(59,130,246,0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 12px rgba(59,130,246,0.3)';
                }}
                onClick={handleExtraFieldsSave}
              >
                <FiSave style={{ fontSize: 18 }} /> {language === 'tr' ? 'Kaydet' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default ExtraMaterialInfoModal;

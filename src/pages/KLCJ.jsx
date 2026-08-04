import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClockIcon,
  BookOpenIcon,
  MegaphoneIcon,
  MapPinIcon,
  BanknotesIcon,
  ChevronRightIcon,
  XMarkIcon,
  ChevronLeftIcon,
CalendarDaysIcon,
  CreditCardIcon,
  ClipboardDocumentIcon,
  BuildingLibraryIcon,
  PrinterIcon,
  MagnifyingGlassIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { supabase } from '../lib/supabase/client';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';

export function KLCJ() {
  // ⚠️ TOUT L’ÉTAT INCHANGÉ
  const [activeTab, setActiveTab] = useState('horaires');
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeUrl, setActiveUrl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
const [selectedDate, setSelectedDate] = useState(new Date());

  const todayRef = useRef(null);
  const captureRef = useRef(null);

  /* ===============================
     🔥 PRINT + WHATSAPP CORE
  =============================== */

  const getPrintableHTML = () => {
    const styles = Array.from(document.styleSheets)
      .map(s => {
        try {
          return Array.from(s.cssRules).map(r => r.cssText).join('');
        } catch {
          return '';
        }
      })
      .join('');

    return `
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>KLCJ Horaires</title>
          <style>
            ${styles}
            * {
              animation: none !important;
              transition: none !important;
              transform: none !important;
            }
            body {
              background: white !important;
              margin: 0;
              padding: 0;
            }
          </style>
        </head>
        <body>
          ${captureRef.current.outerHTML}
        </body>
      </html>
    `;
  };

  // 🖨️ PRINT PARFAIT
  const handlePrint = () => {
    if (!captureRef.current) return;

    const win = window.open('', '_blank', 'width=900,height=650');
    if (!win) return;

    win.document.open();
    win.document.write(getPrintableHTML());
    win.document.close();

    win.onload = () => {
      win.focus();
      win.print();
      win.close();
    };
  };

  // 📲 WHATSAPP IMAGE PARFAITE
  const handleShareImage = async () => {
    if (!captureRef.current) return;

    const toastId = toast.loading('Création de l’image…');

    try {
      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false
      });

      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      const file = new File([blob], 'Horaires_KLCJ.png', { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Horaires KLCJ',
          text: 'Chabbat Chalom 🌸'
        });
      } else {
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = 'Horaires_KLCJ.png';
        link.click();
      }
    } catch (e) {
      toast.error('Erreur génération image');
    } finally {
      toast.dismiss(toastId);
    }
  };
  
  const daysOrder = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'];
  const todayName = daysOrder[selectedDate.getDay()];

  const [openDays, setOpenDays] = useState([todayName]);

  const [zmanim, setZmanim] = useState({
    parasha: 'Chargement...',
    candleLighting: null,
    havdalah: null,
    chkia: null,
    nets: null,
    date: ''
  });

  const synagogueInfo = {
    name: 'KLCJ',
    address: '30 Rue Yossef Hakhmi, Jerusalem',
    logo: 'https://torademy.com/Torademy/KLCJ/Logo_KLCJ.avif',
    logoTorademy: 'https://torademy.com/Torademy/Images/logo2.avif'
  };

  const isIsraelSummerTime = useMemo(() => {
    const jan = new Date(selectedDate.getFullYear(), 0, 1).getTimezoneOffset();
    const jul = new Date(selectedDate.getFullYear(), 6, 1).getTimezoneOffset();
    return Math.max(jan, jul) !== selectedDate.getTimezoneOffset();
  }, [selectedDate]);

  useEffect(() => {
    fetchZmanim(selectedDate);
    // On force l'ouverture du jour sélectionné dans l'onglet cours
    setOpenDays([daysOrder[selectedDate.getDay()]]);
  }, [selectedDate]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      if (activeTab === 'annonces') await loadAnnouncements();
      else if (activeTab === 'horaires') await loadSchedules();
      else if (activeTab === 'cours') await loadPrograms();
      setLoading(false);
    };
    loadData();
  }, [activeTab]);

  const fetchZmanim = async (date) => {
    try {
      const y = date.getFullYear();
      const m = date.getMonth() + 1;
      const d = date.getDate();

      const response = await fetch(`https://www.hebcal.com/shabbat?cfg=json&geonameid=281184&a=on&s=on&gy=${y}&gm=${m}&gd=${d}`);
      const data = await response.json();
      const sunRes = await fetch(`https://api.sunrise-sunset.org/json?lat=31.7683&lng=35.2137&formatted=0&date=${y}-${m}-${d}`);
      const sunData = await sunRes.json();

      const p = data.items.find(i => i.category === 'parashat');
      const h = data.items.find(i => i.category === 'havdalah');

      let adjustedChkia = null;
      let adjustedNets = null;
      let calculatedCandles = null;

      if (sunData.status === "OK") {
        const rawNets = new Date(sunData.results.sunrise);
        adjustedNets = new Date(rawNets.getTime() + 2 * 60000);
        const rawChkia = new Date(sunData.results.sunset);
        adjustedChkia = new Date(rawChkia.getTime() + 4 * 60000);
        calculatedCandles = new Date(adjustedChkia.getTime() - 20 * 60000);
      }

      setZmanim({
        parasha: p ? p.title : 'Semaine',
        candleLighting: calculatedCandles ? calculatedCandles.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : null,
        havdalah: h ? new Date(h.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : null,
        chkia: adjustedChkia,
        nets: adjustedNets,
        date: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
      });
    } catch (e) { console.error("Erreur Zmanim:", e); }
  };

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const resetToday = () => setSelectedDate(new Date());

  const toggleDay = (day) => {
    setOpenDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const roundTo5 = (date) => {
    const m = date.getMinutes();
    const rounded = Math.round(m / 5) * 5;
    const d = new Date(date);
    d.setMinutes(rounded);
    d.setSeconds(0);
    return d;
  };

  const getZmanForDay = (baseZman, targetDay) => {
    if (!baseZman) return null;
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const targetIdx = days.indexOf(targetDay.toLowerCase());
    if (targetIdx === -1) return baseZman;
    const currentIdx = selectedDate.getDay();
    const diff = targetIdx - currentIdx;
    const adjustedZman = new Date(baseZman.getTime());
    adjustedZman.setDate(adjustedZman.getDate() + diff);
    return adjustedZman;
  };

  const formattedSchedules = useMemo(() => {
    return schedules.map(s => {
      let val = s.time_value ? s.time_value.trim() : "";
      if (!val) return s;
      if (val.includes('[chahrith_chabbath]')) val = val.replace('[chahrith_chabbath]', isIsraelSummerTime ? '08:15' : '08:00');
      val = val.replace('[chabbath_start]', zmanim.candleLighting || 'entrée de chabbath');
      val = val.replace('[chabbath_end]', zmanim.havdalah || 'sortie de chabbath');
      const pattern = /\[(nets|chkia)(?:-(\d+))?(?:_(\w+))?\]/g;
      val = val.replace(pattern, (match, type, mins, day) => {
        let base = type === 'nets' ? zmanim.nets : zmanim.chkia;
        if (!base) return type;
        if (day) base = getZmanForDay(base, day);
        let finalTime = mins ? new Date(base.getTime() - parseInt(mins) * 60000) : base;
        return roundTo5(finalTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      });
      return { ...s, time_value: val };
    });
  }, [schedules, zmanim, isIsraelSummerTime]);

  const weeklyPlanning = useMemo(() => {
    const planning = { 'Dimanche': [], 'Lundi': [], 'Mardi': [], 'Mercredi': [], 'Jeudi': [], 'Vendredi': [], 'Chabbat': [] };
    const filteredPrograms = programs.filter(p => 
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.teacher?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    filteredPrograms.forEach(program => {
      const parts = program.day_time?.split(' ') || [];
      const dayPart = parts[0] || "";
      const timePart = parts.slice(1).join(' ') || "À définir";
      let targetDays = [];
      if (dayPart.includes('-')) {
        const [start, end] = dayPart.split('-');
        const startIndex = daysOrder.indexOf(start);
        const endIndex = daysOrder.indexOf(end);
        if (startIndex !== -1 && endIndex !== -1) targetDays = daysOrder.slice(startIndex, endIndex + 1);
      } else if (daysOrder.includes(dayPart)) { targetDays = [dayPart]; }
      const hourMatch = timePart.match(/(\d{2}):(\d{2})/);
      const sortValue = hourMatch ? parseInt(hourMatch[1]) * 100 + parseInt(hourMatch[2]) : 0;
      targetDays.forEach(day => { planning[day].push({ ...program, displayTime: timePart, sortValue }); });
    });
    Object.keys(planning).forEach(day => planning[day].sort((a, b) => a.sortValue - b.sortValue));
    return planning;
  }, [programs, searchTerm]);

  const loadAnnouncements = async () => {
    const { data } = await supabase.from('klcj_announcements').select('*').eq('is_active', true).order('date', { ascending: false });
    setAnnouncements(data || []);
  };
  const loadSchedules = async () => {
    const { data } = await supabase.from('klcj_schedules').select('*').eq('is_active', true).order('order_index', { ascending: true });
    setSchedules(data || []);
  };
  const loadPrograms = async () => {
    const { data } = await supabase.from('klcj_programs').select('*').eq('is_active', true).order('order_index', { ascending: true });
    setPrograms(data || []);
  };

  const groupedSchedules = useMemo(() => {
    const grouped = {};
    formattedSchedules.forEach((s) => {
      const cat = s.category || 'Semaine';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(s);
    });
    return grouped;
  }, [formattedSchedules]);

  const copyIban = () => {
    navigator.clipboard.writeText('Banque Discount (11) - Succursale 162 - Compte 181561664');
    toast.success('Coordonnées copiées !');
  };


  const tabs = [
    { id: 'horaires', label: 'Horaires', icon: ClockIcon },
    { id: 'cours', label: 'Cours', icon: BookOpenIcon },
    { id: 'dons', label: 'Dons', icon: BanknotesIcon },
    { id: 'annonces', label: 'Annonces', icon: MegaphoneIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans relative">
      <style>{`
        @media print {
          @page { size: A4; margin: 10mm; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
          .motion-content { opacity: 1 !important; transform: none !important; }
          .print-container { width: 100% !important; max-width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .schedule-card { 
            break-inside: avoid; 
            border: 1px solid #2563eb !important; 
            margin-bottom: 12px !important;
            border-radius: 12px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .card-header-print { 
            background-color: #f8fafc !important; 
            border-bottom: 1px solid #e2e8f0 !important;
            padding: 4px 12px !important;
          }
          .blue-badge-print { 
            color: #1e40af !important; 
            background: #eff6ff !important; 
            border: 1px solid #bfdbfe !important;
            padding: 2px 8px !important;
            font-weight: 800 !important;
          }
          .print-footer { 
            position: fixed; 
            bottom: 0; 
            width: 100%; 
            padding: 10px 0; 
            border-top: 1px solid #e2e8f0; 
            background: white !important;
            display: flex !important;
            align-items: center;
            justify-content: center;
            gap: 8px;
          }
        }
        .print-only { display: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>

      <div className="no-print"><Header /></div>

      <main className="flex-grow w-full max-w-3xl mx-auto pb-20 print-container" ref={captureRef}>
        
        {/* HEADER D'IMAGE / PRINT */}
        <div className="hidden print:block text-center mb-6 pt-4 border-b pb-4 border-blue-100">
          <img src={synagogueInfo.logo} alt="KLCJ" crossOrigin="anonymous" className="h-20 mx-auto mb-2" />
          <h2 className="text-2xl font-black text-blue-900 uppercase">Horaires de la Synagogue</h2>
          <div className="flex justify-center gap-4 mt-2">
              <p className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">{synagogueInfo.address}</p>
              <p className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-tighter">{zmanim.date}</p>
          </div>
        </div>

        {/* NAVIGATION NO-PRINT */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm no-print">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={synagogueInfo.logo} alt="Logo" className="h-10 w-10 rounded-lg object-contain bg-gray-50 border border-gray-100" />
              <div><h1 className="text-lg font-bold text-gray-900 leading-tight">KLCJ</h1><p className="text-xs text-gray-500">30 Rue Yossef Hakhmi</p></div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleShareImage} className="p-2 text-green-600 bg-green-50 rounded-full border border-green-100 hover:bg-green-100" title="Partager image">
                <ShareIcon className="h-5 w-5" />
              </button>
              <button onClick={() => window.print()} className="p-2 text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"><PrinterIcon className="h-5 w-5" /></button>
              <Link to="/donations" className="p-2 text-rose-600 bg-rose-50 rounded-full border border-rose-100"><BanknotesIcon className="h-5 w-5" /></Link>
            </div>
          </div>
          <div className="flex overflow-x-auto no-scrollbar px-2 gap-1 border-t border-gray-100 bg-white">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>
                <tab.icon className="h-5 w-5" /> {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* CONTENU PRINCIPAL */}
        <div className="px-3 py-4">
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab} 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={false} 
              className="motion-content"
            >
              
              {activeTab === 'horaires' && (
                <div className="space-y-4">
                  {/* BANDEAU BLEU AVEC NAVIGATION */}
                  <div className="bg-gradient-to-br from-blue-700 to-blue-600 rounded-2xl p-4 text-white shadow-md print:bg-blue-50 print:text-blue-900 print:border print:border-blue-200 print:shadow-none">
                    
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10 no-print">
                      <button onClick={() => changeDate(-1)} className="p-1.5 hover:bg-white/20 rounded-full transition-colors">
                        <ChevronLeftIcon className="h-6 w-6" />
                      </button>
                      
                      <button onClick={resetToday} className="flex flex-col items-center group">
                        <span className="text-[10px] uppercase font-bold tracking-widest opacity-70 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                          <CalendarDaysIcon className="h-3 w-3" /> {todayName}
                        </span>
                        <p className="text-sm font-black">{zmanim.date}</p>
                      </button>

                      <button onClick={() => changeDate(1)} className="p-1.5 hover:bg-white/20 rounded-full transition-colors">
                        <ChevronRightIcon className="h-6 w-6" />
                      </button>
                    </div>

                    <div className="flex justify-between items-center text-center">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold opacity-70">Nets (Lever)</span>
                        <span className="text-xl font-black">{zmanim.nets ? zmanim.nets.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span>
                      </div>
                      <div className="text-center">
                        <p className="text-[10px] uppercase opacity-60 mb-0.5">Jérusalem</p>
                        <p className="text-sm font-black">{zmanim.parasha}</p>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-[10px] uppercase font-bold opacity-70">Chkia (Coucher)</span>
                        <span className="text-xl font-black">{zmanim.chkia ? zmanim.chkia.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span>
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(groupedSchedules).map(([category, items]) => (
                        <div key={category} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden schedule-card">
                          <div className="bg-gray-50/50 px-4 py-1.5 border-b border-gray-100 card-header-print">
                            <h3 className="font-bold text-blue-600 text-[10px] uppercase tracking-wider">{category}</h3>
                          </div>
                          <div className="divide-y divide-gray-50">
                            {items.map((s) => (
                              <div key={s.id} className="flex justify-between items-center p-3">
                                <div><div className="font-bold text-gray-900 text-sm">{s.subsection}</div><div className="text-[10px] text-gray-500 font-medium">{s.days}</div></div>
                                <div className="text-sm font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg blue-badge-print">{s.time_value}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'cours' && (
                <div className="space-y-4">
                  <div className="relative no-print">
                    <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input type="text" placeholder="Rechercher un cours..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm outline-none text-sm" />
                  </div>
                  {Object.entries(weeklyPlanning).map(([day, dayPrograms]) => (
                    dayPrograms.length > 0 && (
                      <div key={day} ref={day === todayName ? todayRef : null} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                        <button onClick={() => toggleDay(day)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50">
                          <h3 className="text-lg font-black text-gray-900 flex items-center gap-2">
                            <span className={`w-2 h-6 rounded-full ${day === todayName ? 'bg-purple-600' : 'bg-gray-300'}`}></span>{day}
                          </h3>
                          <ChevronRightIcon className={`h-5 w-5 text-gray-400 transition-transform ${openDays.includes(day) ? 'rotate-90' : ''}`} />
                        </button>
                        {openDays.includes(day) && (
                          <div className="px-4 pb-4 space-y-3">
                            {dayPrograms.map((p, idx) => (
                              <div key={idx} className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-start gap-4">
                                <div className="min-w-[85px] text-center p-2 rounded-lg font-bold text-[10px] bg-purple-50 text-purple-700 uppercase"><ClockIcon className="h-3 w-3 mb-1 mx-auto" />{p.displayTime}</div>
                                <div className="flex-1">
                                  <div className="flex justify-between items-start"><h4 className="font-bold text-gray-900 text-sm">{p.title}</h4>{p.teacher && <span className="text-[9px] font-bold text-purple-600 uppercase bg-purple-100 px-2 py-0.5 rounded">Rav {p.teacher}</span>}</div>
                                  <p className="text-xs text-gray-500 mt-1">{p.description}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  ))}
                </div>
              )}

              {activeTab === 'dons' && (
                <div className="space-y-6">
                  <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                    <h3 className="text-xl font-bold mb-2">Soutenir notre Kehila</h3>
                    <p className="text-rose-100 text-sm mb-6">Votre générosité fait vivre la Synagogue.</p>
                    <button onClick={() => setActiveUrl('https://www.mygabay.com/truma/1066/TROUMA')} className="w-full bg-white text-rose-600 font-bold py-3 rounded-xl shadow-md flex items-center justify-center gap-2">
                      <CreditCardIcon className="h-5 w-5" /> Faire un don par CB
                    </button>
                    <BanknotesIcon className="absolute -bottom-4 -right-4 h-32 w-32 text-white/10 rotate-12" />
                  </div>
                  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm text-center">
                   
                    <div className="bg-gray-50 rounded-xl p-4 relative border border-gray-100">
                      <div className="text-sm font-mono text-gray-700 space-y-1"><p>Banque Discount (11)</p><p>Succursale 162</p><p className="font-bold text-gray-900">Compte: 181561664</p></div>
                      <button onClick={copyIban} className="absolute top-1/2 -translate-y-1/2 right-4 p-2 bg-white rounded-lg shadow-sm border border-gray-100 text-gray-500 active:bg-gray-50"><ClipboardDocumentIcon className="h-5 w-5" /></button>
                      <Link to="/donations" className="mt-4 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"> Toutes les options de don <ChevronRightIcon className="h-4 w-4" /> </Link>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'annonces' && (
                <div className="space-y-4">
                  {announcements.map((a) => (
                    <div key={a.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                      <div className="flex justify-between items-start mb-2"><h3 className="font-bold text-gray-900 text-lg leading-tight">{a.title}</h3><span className="text-[10px] font-bold bg-gray-100 text-gray-400 px-2 py-1 rounded-md">{new Date(a.date).toLocaleDateString('fr-FR')}</span></div>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{a.content}</p>
                    </div>
                  ))}
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* FOOTER PRINT */}
        <div className="hidden print:flex print-footer">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Diffusé par</span>
          <img src={synagogueInfo.logoTorademy} alt="Torademy" className="h-8" />
        </div>
      </main>

      <div className="no-print"><Footer /></div>

      {/* MODAL PAIEMENT */}
      <AnimatePresence>
        {activeUrl && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveUrl(null)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-4xl h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
                <span className="font-semibold text-gray-700">Paiement Sécurisé</span>
                <button onClick={() => setActiveUrl(null)} className="p-1 rounded-full hover:bg-gray-200"><XMarkIcon className="h-6 w-6 text-gray-500" /></button>
              </div>
              <iframe src={activeUrl} title="Don" className="flex-1 w-full border-0" allow="payment" />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
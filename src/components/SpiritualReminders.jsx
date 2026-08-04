import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useTranslation } from '../lib/i18n/LanguageContext';

const todayKey = `spiritual-reminder-${new Date().toISOString().slice(0, 10)}`;
const DISABLE_KEY = 'spiritual-reminders-disabled';
const EXIT_SHOWN_KEY = 'spiritual-exit-shown';

const ENTRY_PRAYER = `יְהִי רָצוֹן מִלְּפָנֶיךָ ה' אֱלֹהַי וֵאלֹהֵי אֲבוֹתַי, שֶׁלֹּא יֶאֱרַע דְּבַר תַּקָּלָה עַל יָדִי, וְלֹא אֶכָּשֵׁל בִּדְבַר הֲלָכָה, וְיִשְׂמְחוּ בִי חֲבֵרַי, שֶׁלֹּא אֹמַר עַל טָמֵא טָהוֹר וְלֹא עַל טָהוֹר טָמֵא, וְלֹא עַל מֻתָּר אָסוּר וְלֹא עַל אָסוּר מֻתָּר, וְלֹא יִכָּשְׁלוּ חֲבֵרַי בִּדְבַר הֲלָכָה וְאֶשְׂמַח בָּהֶם. כִּי יְיָ יִתֵּן חָכְמָה מִפִּיו דַּעַת וּתְבוּנָה. גַּל עֵינַי וְאַבִּיטָה נִפְלָאֹת מִתּוֹרָתֶךָ.

וַאֲנִי תְּפִלָּה לְאֵל נוֹרָא עֲלִילָה לִפְקֹחַ עֵינֵינוּ הָעִוְּרוֹת לִהְיוֹת קוֹלְעִים אֶל הָאֱמֶת מִתְּחִלַּת הָעִיּוּן וְלֹא נִצְטָרֵךְ לְבִנְיָן וּסְתִירָה וְשִׁפּוּץ וּבִטּוּל זְמַן הַיָּקָר. וְלֹא נִיגַע לָרִיק וְלֹא נֵלֵד לַבֶּהָלָה. וְיַשְׁבִּית מִמֶּנּוּ אַהֲבַת הַנִּצּוּחַ שֶׁאֵין יוֹצֵא שׁוּם תּוֹעֶלֶת. אֶלָּא יִהְיֶה כָּל לִמּוּדֵנוּ לְשֵׁם שָׁמַיִם וּלְגַלּוֹת הָאֱמֶת לַאֲמִתּוֹ. וְיַצִּילֶנּוּ מִשְּׁגִיאוֹת וְיַרְאֶנּוּ מִתּוֹרָתוֹ נִפְלָאוֹת. אָמֵן כֵּן יְהִי רָצוֹן (תְּפִלָּה שֶׁחִבֵּר הַגָּאוֹן הָרַב שָׁלוֹם מָשָׂאשׂ זצ"ל)`;

const EXIT_PRAYER = `מוֹדֶה אֲנִי לְפָנֶיךָ יְיָ אֱלֹהֵינוּ וֵאלֹהֵי אֲבֹתֵינוּ, שֶׁשַּׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי בֵּית הַמִּדְרָשׁ. וְלֹא שַׂמְתָּ חֶלְקִי מִיּוֹשְׁבֵי קְרָנוֹת. שֶׁאֲנִי מַשְׁכִּים וְהֵם מַשְׁכִּימִים. אֲנִי מַשְׁכִּים לְדִבְרֵי תוֹרָה וְהֵם מַשְׁכִּימִים לִדְבָרִים בְּטֵלִים. אֲנִי עָמֵל וְהֵם עֲמֵלִים. אֲנִי עָמֵל וּמְקַבֵּל שָׂכָר וְהֵם עֲמֵלִים וְאֵינָם מְקַבְּלִים שָׂכָר. אֲנִי רָץ וְהֵם רָצִים. אֲנִי רָץ לְחַיֵּי הָעוֹלָם הַבָּא, וְהֵם רָצִים לִבְאֵר שַׁחַת. שֶׁנֶּאֱמַר וְאַתָּה אֱלֹהִים תּוֹרִידֵם לִבְאֵר שַׁחַת. אַנְשֵׁי דָּמִים וּמִרְמָה לֹא יֶחֱצוּ יְמֵיהֶם, וַאֲנִי אֶבְטַח בָּךְ.`;

export const SpiritualReminders = () => {
  const [step, setStep] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (localStorage.getItem(DISABLE_KEY)) return;
    if (localStorage.getItem(todayKey)) return;
    const timer = setTimeout(() => setStep('entry'), 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const showExit = () => {
      if (localStorage.getItem(EXIT_SHOWN_KEY)) return;
      localStorage.setItem(EXIT_SHOWN_KEY, 'true');
      setStep('exit');
    };
    const onVisibility = () => { if (document.visibilityState === 'hidden') showExit(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', showExit);
    return () => {
      window.removeEventListener('beforeunload', showExit);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const closeForToday = () => { localStorage.setItem(todayKey, 'done'); setStep(null); };
  const disableReminders = () => { localStorage.setItem(DISABLE_KEY, 'true'); setStep(null); };

  const isEntry = step === 'entry';
  const title = isEntry ? t('spiritual.entryTitle') : t('spiritual.exitTitle');
  const prayer = isEntry ? ENTRY_PRAYER : EXIT_PRAYER;
  const onConfirm = isEntry ? closeForToday : () => setStep(null);

  return (
    <AnimatePresence>
      {step && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm"
            onClick={onConfirm}
          />

          {/* Bottom drawer on mobile, centered modal on desktop */}
          <motion.div
            key="drawer"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="fixed bottom-0 left-0 right-0 z-[10000] sm:inset-0 sm:flex sm:items-center sm:justify-center sm:pointer-events-none"
          >
            <div className="pointer-events-auto w-full sm:w-auto sm:max-w-lg sm:mx-4 bg-white/90 backdrop-blur-xl sm:rounded-2xl rounded-t-3xl shadow-2xl border border-white/60 overflow-hidden">
              {/* Handle pill (mobile) */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 rounded-full bg-gray-300" />
              </div>

              {/* Gradient header bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 via-sky-400 to-blue-600" />

              <div className="px-5 pt-4 pb-5 max-h-[72vh] sm:max-h-[80vh] overflow-y-auto">
                {/* Header row */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-500 mb-0.5">
                      {isEntry ? 'Avant d\'étudier' : 'Après avoir étudié'}
                    </p>
                    <h3 className="text-base font-bold text-gray-900">{title}</h3>
                  </div>
                  <button
                    onClick={onConfirm}
                    className="flex-shrink-0 p-1.5 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
                    aria-label="Fermer"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Prayer text */}
                <div className="bg-blue-50/60 rounded-xl p-4 mb-5 border border-blue-100">
                  <p
                    className="text-base leading-relaxed text-gray-800 whitespace-pre-wrap"
                    dir="rtl"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {prayer}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse sm:flex-row gap-2 justify-end">
                  {isEntry && (
                    <button
                      onClick={disableReminders}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-100 transition-colors"
                    >
                      {t('spiritual.dontRemind')}
                    </button>
                  )}
                  <button
                    onClick={onConfirm}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transition-all"
                  >
                    {isEntry ? t('spiritual.continue') : t('spiritual.amen')}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

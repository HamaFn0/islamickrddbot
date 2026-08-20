"use client";
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabase';
import AuthComponent from './Auth';

// Written by Mohammed Farhad

const YOUR_FASTPAY_NUMBER = process.env.NEXT_PUBLIC_YOUR_FASTPAY_NUMBER || '751 876 5253'; 
const YOUR_FIB_NUMBER = process.env.NEXT_PUBLIC_YOUR_FIB_NUMBER || '782 918 6601'; 
const YOUR_ASIACELL_NUMBER = process.env.NEXT_PUBLIC_YOUR_ASIACELL_NUMBER || '0770 141 0918';
const YOUR_KOREK_NUMBER = process.env.NEXT_PUBLIC_YOUR_KOREK_NUMBER || '0751 876 5253';
const SELLER_PASS_COST = Number(process.env.NEXT_PUBLIC_SELLER_PASS_COST || 2000);

const FREE_SELLING_PROMO_END = new Date(process.env.NEXT_PUBLIC_FREE_SELLING_PROMO_END || '2026-07-22T23:59:59Z');
const USERNAME_CHANGE_COST = Number(process.env.NEXT_PUBLIC_USERNAME_CHANGE_COST || 2000); 

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'uk0ttacc@gmail.com';

const TUTORIAL_IMAGES = {
  publish: '/tutorial/publish.jpg',
  buy: '/tutorial/buy.jpg',
  addbalance: '/tutorial/addbalance.jpg',
  withdraw: '/tutorial/withdraw.jpg',
  favorites: '/tutorial/favorites.jpg',
  mylistings: '/tutorial/mylistings.jpg',
  transfer: '/tutorial/transfer.jpg',
  settings: '/tutorial/settings.jpg',
  adminmessages: '/tutorial/adminmessages.jpg',
};

let CURRENT_LANG = 'ku';
const tGlobal = (key) => TRANSLATIONS[CURRENT_LANG]?.[key] || TRANSLATIONS.ku[key] || key;

function PaymentNumberBox({ color = 'emerald', number }) {
  const [copied, setCopied] = useState(false);
  const colorClass = {
    emerald: 'text-emerald-400',
    sky: 'text-sky-400',
    purple: 'text-purple-400',
    orange: 'text-orange-400',
  }[color] || 'text-emerald-400';

  const handleCopy = async () => {
    const digitsOnly = number.replace(/\D/g, '');
    try {
      await navigator.clipboard.writeText(digitsOnly);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };

  return (
    <div className="text-center space-y-2">
      <p className={`text-sm font-bold ${colorClass}`}>{tGlobal('send_to_number_prefix')}</p>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <bdi dir="ltr" className={`text-2xl sm:text-3xl font-black tracking-wide ${colorClass}`}>{number}</bdi>
        <button
          type="button"
          onClick={handleCopy}
          className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${copied ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500'}`}
        >
          {copied ? `✅ ${tGlobal('number_copied_label')}` : `📋 ${tGlobal('copy_number_btn')}`}
        </button>
      </div>
    </div>
  );
}

function FileUploadBox({ id, accept, multiple, required, onChange, files, icon = '🖼️', label, hint }) {
  const fileList = files ? Array.from(files) : [];
  return (
    <div>
      <input 
        type="file" 
        id={id}
        accept={accept}
        multiple={multiple}
        required={required}
        onChange={onChange}
        className="hidden"
      />
      <label 
        htmlFor={id} 
        className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-zinc-700 hover:border-purple-500 bg-zinc-900 hover:bg-zinc-900/70 rounded-xl p-5 cursor-pointer transition-all text-center"
      >
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-bold text-zinc-300">{label || tGlobal('choose_image_default')}</span>
        {hint && <span className="text-[10px] text-zinc-500">{hint}</span>}
        {fileList.length > 0 && (
          <span className="text-[11px] text-emerald-400 font-bold mt-1">
            ✅ {fileList.length === 1 ? fileList[0].name : `${fileList.length} ${tGlobal('files_selected_suffix')}`}
          </span>
        )}
      </label>
    </div>
  );
}

function ImageReorderPreview({ files, onChange }) {
  if (!files || files.length === 0) return null;
  const move = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= files.length) return;
    const next = [...files];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const remove = (index) => onChange(files.filter((_, i) => i !== index));

  return (
    <div dir="ltr" className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
      {files.map((file, i) => (
        <div key={`${file.name}-${i}`} className="relative bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
          <img src={URL.createObjectURL(file)} alt="" className="w-full h-20 object-cover" />
          {i === 0 && (
            <span className="absolute top-1 left-1 bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded" dir="rtl">{tGlobal('main_image_badge')}</span>
          )}
          <div className="absolute bottom-0 inset-x-0 flex items-center justify-between bg-black/75 px-1.5 py-1">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-white text-xs font-bold disabled:opacity-25 disabled:cursor-not-allowed">‹</button>
            <button type="button" onClick={() => remove(i)} className="text-red-400 hover:text-red-300 text-[11px] font-bold">✕</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} className="text-white text-xs font-bold disabled:opacity-25 disabled:cursor-not-allowed">›</button>
          </div>
        </div>
      ))}
    </div>
  );
}
function UsernameBadge({ username, email, onClick, avgRating, reviewCount }) {
  if (!username) return null;
  const isAdmin = email === ADMIN_EMAIL;
  const cls = isAdmin ? "text-amber-300 font-black drop-shadow-[0_0_6px_rgba(251,191,36,0.85)]" : "";
  return (
    <span className="inline-flex items-center gap-1.5 flex-wrap">
      <span className={cls}>
        {username}{isAdmin && ' 👑'}
        {typeof avgRating === 'number' && reviewCount > 0 && (
          <span className="text-amber-400 font-bold text-[10px] ml-1">★{avgRating.toFixed(1)} ({reviewCount})</span>
        )}
      </span>
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          className="text-[10px] font-bold text-purple-300 bg-purple-950/50 hover:bg-purple-900/70 border border-purple-800 px-2 py-0.5 rounded-full cursor-pointer transition-colors"
        >
          {tGlobal('view_profile')}
        </button>
      )}
    </span>
  );
}

function OnlineDot({ online, lastSeenAt, showLabel }) {
  const relativeTime = (ts) => {
    if (!ts) return null;
    const diffMs = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return tGlobal('time_now');
    if (mins < 60) return `${mins} ${tGlobal('time_minutes_ago')}`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} ${tGlobal('time_hours_ago')}`;
    const days = Math.floor(hrs / 24);
    return `${days} ${tGlobal('time_days_ago')}`;
  };
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500">
      <span className={`w-2 h-2 rounded-full ${online ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.9)]' : 'bg-zinc-600'}`}></span>
      {showLabel && (online ? <span className="text-emerald-400 font-bold">{tGlobal('status_online')}</span> : <span>{lastSeenAt ? `${tGlobal('last_active_prefix')} ${relativeTime(lastSeenAt)}` : tGlobal('status_offline')}</span>)}
    </span>
  );
}

function Avatar({ url, fallbackText = '?', sizeClass = 'w-7 h-7', onClick }) {
  const commonProps = onClick
    ? { onClick, title: tGlobal('view_profile_plain'), className: `${sizeClass} rounded-full flex-shrink-0 cursor-pointer ring-0 hover:ring-2 hover:ring-purple-500 transition-all` }
    : { className: `${sizeClass} rounded-full flex-shrink-0` };
  if (url) {
    return <img src={url} alt="Profile" {...commonProps} className={`${commonProps.className} object-cover border border-zinc-700`} />;
  }
  return (
    <div {...commonProps} className={`${commonProps.className} bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 font-bold`}>
      {fallbackText?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

function CountdownRow({ timestamp }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTime = () => {
      const createdTime = new Date(timestamp);
      const endTime = new Date(createdTime.getTime() + 24 * 60 * 60 * 1000);
      const now = new Date();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeLeft(tGlobal("countdown_ended"));
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [timestamp]);

  return <span>{timeLeft}</span>;
}

// Written by Mohammed Farhad

const TRANSLATIONS = {
  ku: {
    site_title: "مارکێتی فۆرتنایت و ڕەینبۆ",
    admin_panel_title: "کۆنترۆڵی ئەدمین",
    my_wallet: "جزدانی من",
    available_balance: "باڵانسی بەردەست",
    on_hold_balance: "ڕاگیراو (٢٤ کاتژمێر)",
    view_holds: "🔎 بینینی ڕاگیراوەکان",
    add_funds_btn: "➕ زیادکردنی پارە",
    withdraw_btn: "➖ داواکردنی دەرهێنانی پارە",
    nav_all_accounts: "🛍️ هەموو ئەکاونتەکان",
    nav_publish: "📤 فرۆشتنی ئەکاونت",
    nav_purchases: "📜 مێژووی کڕینەکان",
    nav_my_posts: "📊 بەڕێوەبردنی پۆستەکان",
    nav_add_funds: "💸 زیادکردنی باڵانس",
    seller_pass_purpose_label: "مۆڵەتی فرۆشتن",
    free_selling_promo_banner_title: "🎉 بۆ ماوەی 3 ڕۆژ، هەموو بەکارهێنەران دەتوانن بەخۆڕایی ئەکاونت بۆ فرۆشتن بڵاو بکەنەوە، بەبێ پێویستی بە کڕینی مۆڵەتی فرۆشتن!",
    free_selling_promo_banner_end_prefix: "کاتی تەواوبوونی ئەم دەرفەتە:",
    this_account_purpose_label: "ئەم ئەکاونتە",
    deposit_note_add_prefix: "زیاد بکە ",
    deposit_note_add_suffix: " لە ڕێگەی یەکێک لەم شێوازانەی خوارەوە بۆ کڕینی",
    nav_withdraw: "🏧 دەرهێنانی پارە",
    nav_transfer: "💸 گواستنەوەی باڵانس",
    nav_settings: "⚙️ ڕێکخستنی هەژمار",
    nav_admin_messages: "📩 پەیامەکانی بەڕێوەبەر",
    nav_creator_contacts: "📞 پەیوەندی دروستکەری وێبسایت",
    nav_tutorial: "📚 ڕێنمایی بەکارهێنان",
    creator_contacts_title: "📞 پەیوەندی دروستکەری وێبسایت",
    creator_contacts_subtitle: "ئەگەر پرسیارێکت هەیە یان پێویستت بە یارمەتییە، پەیوەندیم پێوە بکە:",
    contact_phone_whatsapp_label: "☎️ مۆبایل / واتساپ",
    contact_email_label: "📧 ئیمەیل",
    contact_facebook_label: "📘 فەیسبووک / مەسنجەر",
    contact_telegram_label: "✈️ تێلێگرام",
    tutorial_title: "📚 ڕێنمایی بەکارهێنانی ماڵپەڕ",
    tutorial_subtitle: "کلیک لەسەر هەر پرسیارێک بکە بۆ بینینی وەڵامەکەی.",
    tutorial_q_publish: "چۆن ئەکاونتێک بۆ فرۆشتن بڵاو بکەمەوە؟",
    tutorial_a_publish: "1- بڕۆ بۆ تابی 📤 فرۆشتنی ئەکاونت\n2- مۆڵەتی فرۆشتن بکڕە بە 2,000 IQD\n3- فۆرمەکە پڕبکەرەوە بە زانیاری و وێنەکانی ئەکاونتەکەت\n4- بۆ فرۆشتن بڵاوی بکەرەوە.",
    tutorial_q_buy: "چۆن ئەکاونتێک بکڕم؟",
    tutorial_a_buy: "1- بڕۆ بۆ تابی 🛍️ هەموو ئەکاونتەکان\n2- ئەکاونتێک هەڵبژێرە کە پێت خۆشە\n3- کلیک لە کڕینی خێرا 💳 بکە\n4- پاشان لە 📜 مێژووی کڕینەکان زانیارییە تایبەتییەکانی ئەکاونتەکە بگۆڕە\n5- دوای پشکنین و گۆڕینی هەموو زانیارییەکان، ئەگەر هەموو شتێک باش بوو کلیک لە ✅ باشە، پەسەندی دەکەم بکە، ئەگەر کێشەیەک هەبوو کلیک لە 🚩 گلەیی/کێشە هەیە بکە.",
    tutorial_q_addbalance: "چۆن باڵانس زیاد بکەم؟",
    tutorial_a_addbalance: "1- بڕۆ بۆ 💸 زیادکردنی باڵانس\n2- شێوازی پارەدانت هەڵبژێرە\n3- پارەکە لە ڕێگەی فاست پەی/FIB/ئاسیاسێل/کۆرەکەوە بنێرە بۆ ژمارەی دراوکراوی بەڕێوەبەر/خاوەن\n4- بەڕێوەبەر پشکنینی دەکات و باڵانسەکەت بۆ زیاد دەکات.",
    tutorial_q_withdraw: "چۆن باڵانس دەربهێنم؟",
    tutorial_a_withdraw: "1- بڕۆ بۆ 🏧 دەرهێنانی پارە\n2- شێوازی وەرگرتنی پارەت هەڵبژێرە\n3- ژمارەی فاست پەی/FIB/ئاسیاسێل/کۆرەکەت و بڕی ئەو پارەیەی دەتەوێت دەریبهێنیت بنووسە\n4- بەڕێوەبەر پشکنینی دەکات و پارەکە بۆ ژمارەکەت دەنێرێت.",
    tutorial_q_favorites: "چۆن ئەکاونتێک زیاد بکەم بۆ بەشی دڵخوازەکانم؟",
    tutorial_a_favorites: "1- کاتێک بەدوای ئەکاونتەکاندا دەگەڕێیت لە 🛍 هەموو ئەکاونتەکان، کلیک لەسەر ئایکۆنی دڵ ❤️ بکە لەسەر ئەو ئەکاونتەی دەتەوێ\n2- هەموو ئەو ئەکاونتانەی دڵەکەت لەسەر داناون لە بەشی دڵخوازەکانم دەیانبینیت\n3- دووبارە کلیک لەسەر دڵەکە بکە بۆ لابردنی لە لیستی دڵخوازەکان \n4- ئەگەر ئەکاونتێکیشت بە هەرزانتر لە نرخی خۆی حەز لێبوو، کلیک لە دڵەکە بکە و لە تێبینی ئەو نرخەی دەتەوێ بینووسە، خاوەنی ئەکاونتەکە دەتوانێ بیبینێت و تەنها بۆتۆی بکات بەو نرخە.",
    tutorial_q_mylistings: "چۆن پۆستەکانی خۆم بەڕێوە ببەم؟",
    tutorial_a_mylistings: "1- لە بەشیبەڕێوەبردنی پۆستەکان هەموو ئەکاونتەکانی کە بۆ فرۆشتن بڵاوت کردونەتەوە دەیانبینی\n2- دەتوانی لە بەشی چات ئەو کەسانەی نامەیان بۆ ناردووی بۆ ئەو ئەکاونتە بیانبینیت و وەڵامیان بەیتەوە، یان زانیاری و نرخی ئەکاونتەکە بگۆڕیت، یان بیسڕیتەوە\n3- کاتێک ئەکاونتێک دەفرۆشرێت، یوزەرنەیمی کڕیار و کاتی فرۆشتنەکە لێرە دەبینیت.",
    tutorial_q_transfer: "چۆن باڵانس بۆ کەسێکی تر بنێرم؟",
    tutorial_a_transfer: "1- بڕۆ بەشی 💸 گواستنەوەی باڵانس\n2- یوزەرنەیمی ئەو کەسەی دەتەوێت پارەی بۆ بنێریت بینووسە\n3- بڕی پارەکە بنووسە و پشتڕاستی بکەرەوە\n4- پارەکە دەستبەجێ دەگاتە باڵانسی بەردەستی وەرگر — ئەم کردارە ناتوانرێت بگەڕێندرێتەوە، تکایە پێش ناردن دڵنیابە لە یوزەرنەیم و بڕی پارەکە.",
    tutorial_q_settings: "چۆن وێنەی پڕۆفایل، یوزەرنەیم و پاسۆرد بگۆڕم؟",
    tutorial_a_settings: "1- بڕۆ بەشی ⚙️ ڕێکخستنی هەژمار\n2- وێنەی پرۆفایل زیاد بکە یان بیگۆڕە\n3- ناوی بەکارهێنەرەکەت بگۆڕە (یەکەم گۆڕین بەخۆڕاییە)\n4- وشەی نهێنی هەر کاتێک بتەوێ لێرەوە بیگۆڕە.",
    tutorial_q_adminmessages: "پەیامەکانی بەڕێوەبەر؟",
    tutorial_a_adminmessages: "1- ئەگەر بەڕێوەبەر پەیامێکی تایبەتی بۆ ناردیت (یان تۆی زیادکرد بۆ گروپێک سەبارەت بە کڕین یان گلەییەک)، لێرەدا دەیدۆزیتەوە\n2- کلیک لەسەری بکە بۆ کردنەوەی و وەڵامدانەوە\n3- هەر کاتێک پەیامێکی نوێ هەبێت لێرە ئاگادارکردنەوەت بۆ دێت.",
    nav_favorites: "❤️ دڵخوازەکانم",
    logout: "چوونەدەرەوە 🚪",
    admin_toggle_on: "بینینی مارکێت 🛒",
    admin_toggle_off: "کۆنترۆڵی ئەدمین 🛠️",
    buy_now: "کڕینی خێرا 💳",
    chat_btn: "💬 چات",
    view_details: "بینینی وردەکاری 🔎",
    view_profile: "بینینی پرۆفایل 👤",
    language_switch_to: "English",

    choose_image_default: "کلیک بکە بۆ هەڵبژاردنی وێنە",
    files_selected_suffix: "فایل هەڵبژێردرا",
    main_image_badge: "وێنەی سەرەکی",
    view_profile_plain: "بینینی پرۆفایل",
    time_now: "ئێستا",
    time_minutes_ago: "خولەک لەمەوپێش",
    time_hours_ago: "کاتژمێر لەمەوپێش",
    time_days_ago: "ڕۆژ لەمەوپێش",
    status_online: "ئۆنلاین",
    status_offline: "ئۆفلاین",
    last_active_prefix: "دواین چالاکی:",

    protected_chat_title: "💬 چاتی پارێزراوی نێوان کڕیار و فرۆشیار",
    protected_chat_subtitle: "گفتوگۆکردنی ڕاستەوخۆ دەربارەی ئەکاونتەکە",
    no_buyer_messages_yet: "هیچ کڕیارێک هێشتا پەیامی نەناردووە.",
    buyer_fallback_name: "کڕیار",
    back_to_buyer_list: "‹ گەڕانەوە بۆ لیستی کڕیارەکان",
    no_messages_yet: "هیچ نامەیەک لێرە نییە، نامەیەک بنوسە بۆ دەستپێکردن...",
    msg_seen: "✓✓ بینراوە",
    msg_sent: "✓ نێردراوە",
    message_input_placeholder: "نامەکەت لێرە بنوسە...",
    send_btn: "ناردن 🚀",

    my_favorites_title: "❤️ دڵخوازەکانم",
    loading_ellipsis: "چاوەڕوانبە...",
    no_favorites_yet: "هێشتا هیچ ئەکاونتێکت زیاد نەکردووە بۆ دڵخوازەکان.",
    status_available: "بەردەستە",
    status_sold: "فرۆشراوە",
    favorite_note_placeholder: "بۆ نموونە: حەزم لێیەتی بە 5000...",
    edit_note_suffix: "(دەستکاری بکە)",
    add_note_for_seller: "📝 زیادکردنی تێبینی بۆ فرۆشیار",
    view_btn: "بینین 🔎",
    remove_heart_btn: "لابردن ❤️",

    purchase_history_title: "📜 مێژووی کڕینەکان",
    no_accounts_purchased: "هیچ ئەکاونتێک نەکڕدراوە.",
    purchased_private_details_label: "🔑 زانیارییە پارێزراوەکانی ئەکاونتی کڕدراو:",
    on_hold_purchase_notice: "⏳ چێکی ئەکاونتەکە بکە، ئەگەر هیچ کێشە نەبوو لە خوارەوە (پەسەندی بکە) بۆ ئەوەی ڕاستەخۆ پارەکە بگات بە فرۆشیار، ئەگەر کێشە هەبوو وە لە چات لەگەڵ فرۆشیار پێتان چارەسەر نەکرا لە خوارەوە (گلەیی/کێشە هەیە) بکە.",
    payment_released_notice: "✅ پارەی ئەم کڕینە گوازراوەتەوە بۆ فرۆشیار.",
    purchase_cancelled_notice: "❌ ئەم کڕینە لەلایەن بەڕێوەبەرەوە هەڵوەشێنراوەتەوە.",
    chat_short_btn: "💬 چات",
    waiting_ellipsis: "...چاوەڕوانبە",
    confirm_purchase_btn: "✅ باشە، پەسەندی دەکەم",
    report_issue_btn: "🚩 گلەیی/کێشە هەیە",
    review_sent_thanks: "⭐ هەڵسەنگاندنت نێردراوە، سوپاس!",
    rate_this_purchase_btn: "⭐ هەڵسەنگاندنی ئەم کڕینە",

    manage_listings_title: "📊 بەڕێوەبردنی پۆستەکان",
    no_listings_yet: "تۆ هێشتا هیچ ئەکاونتێکت دانەناوە بۆ فرۆشتن.",
    buyer_label: "کڕیار:",
    sold_at_prefix: "🕒 فرۆشراوە لە:",
    view_favoriters_btn: "❤️ دڵخوازکراوان",
    edit_btn: "✏️ دەستکاریکردن",
    delete_post_btn: "سڕینەوە پۆست 🗑️",

    pm_fastpay: "فاست پەی (FastPay)",
    pm_fib: "یەکەم بانکی عێراقی (FIB)",
    pm_asiacell_code: "ئاسیاسێل",
    pm_korek_code: "کۆرەک",
    pm_asiacell_withdraw: "ئاسیاسێل (Asiacell)",
    pm_korek_withdraw: "کۆرەک (Korek)",

    add_funds_title: "💸 ڕێگاکانی زیادکردنی باڵانس",
    send_to_number_prefix: "بینێرە بۆ ئەم ژمارەیە:",
    amount_iqd_placeholder: "بڕی پارە (IQD)",
    click_add_receipt_image: "کلیک بکە بۆ زیادکردنی وێنەی پسوولە",
    submit_transfer_receipt_btn: "ناردنی پسوولەی گواستنەوە",
    fib_white_screenshot_warning: "⚠️ ئەگەر وێنەی سکرینشۆتی FIB سپی/بەتاڵ دەرچوو، ئاساییە تەنها بڕی ئەو پارەیەی ناردووتە لەگەڵ ناوی FIB خۆت بنووسە.",
    fib_name_placeholder: "ناوی FIB خۆت بنووسە",
    click_add_image_optional: "کلیک بکە بۆ زیادکردنی وێنە (ئارەزوومەندانە)",
    submit_request_btn: "ناردنی داواکاری",
    card_5000_discount_notice: "ℹ️ لە هەر 5,000 دینارێک، 1,000 کەمتر وەر دەگریت (بۆ نموونە: کارتی 5,000 بنێری 4,000 وەر دەگریت..)",
    card_value_placeholder: "نرخی کارتەکە (نموونە: 5000, 10000, 15000)",
    amount_received_label: "بڕی وەرگرتن:",
    asiacell_code_placeholder: "کۆدی کارتی ئاسیا بنوسە",
    submit_asiacell_code_btn: "ناردنی کۆدی ئاسیاسێل",
    korek_code_placeholder: "کۆدی کارتی کۆرەک بنوسە",
    submit_korek_code_btn: "ناردنی کۆدی کۆرەک",
    choose_deposit_method_title: "شێوازی زیادکردنی باڵانس هەڵبژێرە",
    send_pin_code_option: "📇 ناردنی کۆدی کارت",
    send_to_number_option: "📱 ناردن بۆ ژمارە",
    copy_number_btn: "کۆپی",
    number_copied_label: "کۆپی کرا!",
    transaction_screenshot_label: "وێنەی مامەڵەکە",

    withdraw_funds_title: "🏧 داواکردنی دەرهێنانی پارە",
    available_to_withdraw_prefix: "باڵانسی بەردەستت بۆ دەرهێنان:",
    no_balance_to_withdraw: "هیچ باڵانسی بەردەستت نییە بۆ دەرهێنان.",
    selected_method_prefix: "شێوازی هەڵبژێردراو:",
    withdraw_amount_label: "بڕی پارە بۆ دەرهێنان (IQD)",
    max_prefix: "زۆرترین:",
    phone_number_label: "ژمارەی مۆبایل",
    phone_number_placeholder: "ژمارەی مۆبایلەکەت بنووسە",
    sending_ellipsis: "ناردن...",
    submit_withdraw_request_btn: "ناردنی داواکاری دەرهێنان",

    transfer_balance_title: "💸 گواستنەوەی باڵانس بۆ کەسێکی تر",
    available_balance_prefix: "باڵانسی بەردەستت:",
    no_balance_to_send: "هیچ باڵانسی بەردەستت نییە بۆ ناردن.",
    recipient_username_label: "ناوی بەکارهێنەری (username) وەرگر",
    recipient_username_placeholder: "ناوی بەکارهێنەری (username) ئەو کەسەی باڵانسی بۆ دەنێریت",
    transfer_amount_label: "بڕی پارە (IQD)",
    checking_ellipsis: "پشکنین...",
    search_user_btn: "گەڕان بۆ بەکارهێنەر",
    confirm_send_prefix: "دڵنیای لە ناردنی",
    confirm_send_to: "بۆ",
    action_irreversible_warning: "⚠️ ئەم کردارە کۆتاییە و ناتوانرێت هەڵبوەشێنرێتەوە.",
    confirm_yes_send_btn: "✅ دڵنیام، بینێرە",
    go_back_btn: "< گەڕانەوە",

    profile_picture_label: "🖼️ وێنەی پرۆفایل",
    click_change_image: "کلیک بکە بۆ گۆڕینی وێنە",
    uploading_ellipsis: "بارکردن...",
    save_image_btn: "پاشەکەوتکردنی وێنە 💾",
    username_field_label: "ناوی بەکارهێنەر (Username)",
    username_field_title: "4-20 پیت: پیتی ئینگلیزی، ژمارە، بۆشایی، _ یان -",
    username_hint: "4 بۆ 20 پیت. تەنها پیتی ئینگلیزی، ژمارە، بۆشایی، (_) و (-)",
    username_cost_hint_prefix: "گۆڕینی یەکەم جار بەخۆڕاییە. گۆڕینەکانی دواتر بڕی",
    username_cost_hint_suffix: "IQD لە باڵانست کەم دەکاتەوە.",
    change_username_btn: "گۆڕینی ناوی بەکارهێنەر",
    change_password_title: "گۆڕینی ووشەی نهێنی هەژمار (Password)",
    current_password_label: "ووشەی نهێنی ئێستا",
    new_password_label: "ووشەی نهێنی نوێ",
    password_hint: "لانی کەم 8 پیت، و نابێت وەک ناوی بەکارهێنەرت بێت.",
    confirm_new_password_label: "دووبارەکردنەوەی ووشەی نهێنی نوێ",
    change_password_btn: "گۆڕینی ووشەی نهێنی",

    admin_messages_title: "📩 پەیامەکانی بەڕێوەبەر",
    no_messages: "هیچ پەیامێک نییە.",
    group_label: "گروپ",
    message_label: "پەیام",
    admin_fallback_label: "بەڕێوەبەر",
    delete_for_everyone_title: "سڕینەوە بۆ هەموو لایەنەکان",

    countdown_ended: "کۆتایی هاتووە (ئامادەیە بۆ بەکارهێنان)",
    switch_to_kurdish_title: "گۆڕین بۆ کوردی",
    notif_tab_chats: "چات",
    notif_tab_sales: "فرۆشراوەکان",
    notif_tab_money: "پارە",
    mark_all_as_read: "نیشانکردنی هەموو وەک خوێندراوە",
    no_notifications: "هیچ ئاگادارکردنەوەیەک نییە.",
    confirmation_image_alt: "وێنەی پشتڕاستکردنەوە",

    held_funds_list_title: "لیستی پارە ڕاگیراوەکان",
    no_held_funds: "هیچ بڕە پارەیەکی ڕاگیراو بوونی نییە لە ئێستادا.",
    held_account_funds_fallback: "پارەی ڕاگیراوی ئەکاونت",
    amount_label: "بڕی پارە:",

    report_about_prefix: "🚩 گلەیی سەبارەت بە:",
    report_instructions: "کێشەکەت بە وردی باس بکە (بۆ نموونە: ئەکاونتەکە کارا نییە، وشەی نهێنی گۆڕدراوە، هتد). بەڕێوەبەر پەیامەکەت دەبینێت و پەیوەندیت پێوە دەکات.",
    report_textarea_placeholder: "کێشەکەت لێرە بنووسە...",
    evidence_image_label: "وێنەی بەڵگە (ئارەزوومەندانە)",
    click_add_screenshot_optional: "کلیک بکە بۆ زیادکردنی وێنەی سکرینشۆت (ئارەزوومەندانە)",
    uploading_image_ellipsis: "بارکردنی وێنە...",
    send_report_to_admin_btn: "🚩 ناردنی گلەیی بۆ بەڕێوەبەر",

    game_fortnite: "فۆرتنایت",
    game_rainbow6: "ڕەینبۆ سیکس سیج",

    filter_all: "🗂️ هەموو ئەکاونتەکان",
    no_accounts_available: "لەم کاتەدا هیچ ئەکاونتێک بەردەست نییە",
    accounts_available_now: "ئەکاونت بەردەستە ئێستا",
    special_price_badge: "🎁 نرخی تایبەت",
    no_description: "هیچ زانیارییەک نییە.",
    verified_badge: "✅ لینکەکە پشکنراوە",
    add_to_favorites: "زیادکردن بۆ دڵخوازەکان",
    remove_from_favorites: "لابردن لە دڵخوازەکان",
    seller_label: "فرۆشیار:",
    skins_count_badge_label: "⚡ ژمارەی سکین:",

    account_description_label: "وەسفی ئەکاونت:",
    no_description_for_post: "هیچ زانیارییەک نییە بۆ ئەم پۆستە.",
    account_verification_label: "✅ پشکنینی ئەکاونت:",
    view_check_at: "🔗 بینینی پشکنین لە",
    view_full_inventory_image: "بینینی وێنەی ئینڤێنتۆری بە قەبارەی تەواو ↗",
    requested_price_label: "نرخی داواکراو:",
    view_who_favorited: "❤️ بینینی ئەوانەی زیادیان کردووە بۆ دڵخوازەکان",

    publish_page_title: "📤 دانانی ئەکاونت بۆ فرۆشتن",
    seller_pass_inactive: "⚠️ مۆڵەتی ئەکاونت فرۆشتنت چالاک نییە یان بەسەرچووە.",
    buy_seller_pass_btn: "کڕینی مۆڵەتی ئەکاونت فرۆشتن (2,000 IQD / مانگانە) 💳",
    which_game_question: "جۆری ئەکاونت؟",
    account_title_label: "ناونیشانی ئەکاونت",
    account_title_placeholder_r6: "بۆ نموونە: ubisoft gmail all link zaman",
    account_title_placeholder_fn: "بۆ نموونە: epic gmail all link zaman",
    sale_price_label: "نرخی فرۆشتن (IQD)",
    sale_price_placeholder: "بۆ نموونە: 10000",
    total_skins_label: "کۆی گشتی سکین",
    total_skins_placeholder: "بۆ نموونە: 63",
    account_images_label: "🖼️ وێنەکانی ئەکاونت — دەتوانی چەند وێنەیەک هەڵبژێریت",
    choose_images_label: "کلیک بکە بۆ هەڵبژاردنی وێنەکان (چەندین وێنە)",
    choose_images_hint: "دەتوانی چەند وێنەیەک هەڵبژێریت",
    reorder_images_hint: "◀ ▶ بەکاریان بهێنە بۆ گۆڕینی ڕیزبەندی وێنەکان — یەکەم وێنە دەبێتە وێنەی سەرەکی.",
    or_divider: "— یان —",
    check_link_section_label: "🎯 لینکی چێکی ئەکاونت:",
    check_link_label: "لینکی پشکنین (تەنها لە",
    account_desc_label: "وەسفی ئەکاونت",
    account_desc_placeholder: "وردەکاری دەربارەی ئەکاونتەکە بنووسە، زانیاری گشتی..",
    private_details_label: "🔐 زانیارییە تایبەتەکانی ئەکاونتەکە بنووسە (تەنها لای کڕیار دیار دەبێت دوای کڕینی ئەکاونتەکە):",
    private_details_placeholder_r6: "ئیمێڵ و پاسۆردی یوبیسۆفت و ستیم و ئێکسبۆکس و پلەیستەیشن… هەموو زانیارییەکان لێرە بنووسە.",
    private_details_placeholder_fn: "ئیمێڵ و پاسۆردی ئیپیک و جیمێڵ و ئێکسبۆکس و پلەیستەیشن… هەموو زانیارییەکان لێرە بنووسە.",
    uploading_images_btn: "وێنەکان باردەکرێن...",
    publish_account_btn: "بڵاوکردنەوەی ئەکاونت 🚀",

    edit_post_title: "✏️ دەستکاریکردنی پۆست",
    post_description_label: "وەسفی پۆستەکە",
    private_account_details_short: "🔐 زانیارییە تایبەتەکانی ئەکاونت:",
    saving_btn: "پاشەکەوت دەکرێت...",
    save_changes_btn: "پاشەکەوتکردنی گۆڕانکارییەکان 💾",

    user_profile_title: "👤 پرۆفایلی بەکارهێنەر",
    profile_not_found: "پرۆفایل نەدۆزرایەوە.",
    joined_on_prefix: "📅 خۆی تۆمارکردووە لە",
    reviews_word: "هەڵسەنگاندن",
    positive_rating_label: "ئەرێنی (4-5★)",
    neutral_rating_label: "ئاسایی (3★)",
    negative_rating_label: "نەرێنی (1-2★)",
    accounts_sold_label: "ئەکاونتی فرۆشراو",
    reviews_section_title: "هەڵسەنگاندنەکان",
    no_reviews_yet: "هیچ هەڵسەنگاندنێک نییە.",
    by_prefix: "لەلایەن",
    a_buyer_fallback: "کڕیارێک",
    auto_review_notice: "🤖 ئەم هەڵسەنگاندنە بەشێوەیەکی ئۆتۆماتیکی نێردراوە دوای 7 ڕۆژ لە کڕین بەبێ وەڵامی کڕیار.",

    review_of_prefix: "⭐ هەڵسەنگاندنی:",
    review_comment_placeholder: "کۆمێنت (ئارەزوومەندانە)...",
    submit_review_btn: "⭐ ناردنی هەڵسەنگاندن",

    listing_favoriters_title: "❤️ دڵخوازکردنەکانی ئەم پۆستە",
    no_one_favorited_yet: "هیچ کەس ئەم پۆستەی بۆ دڵخوازەکانی زیاد نەکردووە.",
    already_sent_special_offer: "🎁 پێشتر نرخێکی تایبەتت پێشکەشکردووە",
    special_price_placeholder: "نرخی تایبەت (نموونە: 5000)",
    send_offer_btn: "🎁 ناردن",

    add_to_favorites_title: "❤️ زیادکردن بۆ دڵخوازەکان",
    favorite_note_hint: "دەتوانیت تێبینیەک بۆ فرۆشیار بنووسیت (ئارەزوومەندانە)، بۆ نموونە: \"حەزم لێیەتی بۆ 6000\"",
    note_optional_placeholder: "تێبینی (ئارەزوومەندانە)...",
    add_heart_btn: "❤️ زیادکردن",
    without_note_btn: "بەبێ تێبینی",
    delete_word: "سڕینەوە",

    no_messages_send_first: "هیچ نامەیەک لێرە نییە، نامەیەک بنێرە بۆ دەستپێکردن...",
    send_word: "ناردن",

    deposit_sent_to_admins: "داواکاریەکەت نێردرا بۆ بەڕێوەبەران، چاوەڕێی پەسەندکردن بکە.",
    deposit_saved_telegram_delayed: "داواکاریەکەت پاشەکەوتکرا، بەڵام ناردنی ئاگاداری کەمێک دواکەوت.",
    asiacell_code_sent_for_check: "کۆدی ئاسیاسێڵ نێردرا بۆ پشکنین، چاوەڕێی پەسەندکردن بکە.",
    korek_code_sent_for_check: "کۆدی کۆرەک نێردرا بۆ پشکنین، چاوەڕێی پەسەندکردن بکە.",
    err_card_must_be_5000_multiple: "بڕی کارت دەبێت بە هەزاری 5000 تەواو بێت (نموونە: 5000, 10000, 15000...)",
    err_pick_withdraw_method: "تکایە شێوازی دەرهێنانی پارە هەڵبژێرە.",
    err_enter_valid_amount: "تکایە بڕێکی دروست بنووسە.",
    err_enter_phone_number: "تکایە ژمارەی مۆبایل بنووسە.",
    success_withdraw_request_sent: "داواکاری دەرهێنانی پارەت نێردرا، چاوەڕێی پەسەندکردن بکە.",
    err_pick_valid_amount: "تکایە بڕێکی دروست هەڵبژێرە.",
    err_amount_exceeds_balance: "ئەم بڕە زیاترە لە باڵانسی بەردەستت",
    err_cant_send_to_self: "ناتوانیت پارە بۆ خۆت بنێریت.",
    err_username_not_found: "ئەم ناوی بەکارهێنەرە نەدۆزرایەوە.",
    transfer_success_suffix: "بە سەرکەوتوویی نێردرا بۆ",
    alert_error_occurred: "هەڵە ڕوویدا:",

    err_price_must_be_thousand: "نرخ دەبێت بە هەزاری تەواو بێت (نموونە: 1000, 2000, 5000...)",
    err_at_least_one_image: "تکایە لانیکەم یەک وێنە بۆ ئەکاونتەکە دابنێ.",
    err_check_link_domain_only: "لینکی پشکنین تەنها لە ماڵپەڕی وەردەگیرێت:",
    success_account_posted: "ئەکاونتەکە بەسەرکەوتوویی پۆست کرا! 🚀",
  },
  en: {
    site_title: "Fortnite and Rainbow Market",
    admin_panel_title: "Admin Control Panel",
    my_wallet: "My Wallet",
    available_balance: "Available Balance",
    on_hold_balance: "On Hold (24h)",
    view_holds: "🔎 View Holds",
    add_funds_btn: "➕ Add Funds",
    withdraw_btn: "➖ Request Withdrawal",
    nav_all_accounts: "🛍️ All Accounts",
    nav_publish: "📤 Sell an Account",
    nav_purchases: "📜 Purchase History",
    nav_my_posts: "📊 Manage My Listings",
    nav_add_funds: "💸 Add Balance",
    seller_pass_purpose_label: "the selling pass",
    free_selling_promo_banner_title: "🎉 For 3 days, everyone can publish accounts for sale completely free — no selling pass required!",
    free_selling_promo_banner_end_prefix: "This offer ends:",
    this_account_purpose_label: "this account",
    deposit_note_add_prefix: "Add ",
    deposit_note_add_suffix: " through one of the payment methods below to purchase",
    nav_withdraw: "🏧 Withdraw Funds",
    nav_transfer: "💸 Transfer Balance",
    nav_settings: "⚙️ Account Settings",
    nav_admin_messages: "📩 Admin Messages",
    nav_creator_contacts: "📞 Web Creator Contacts",
    nav_tutorial: "📚 Tutorial",
    creator_contacts_title: "📞 Web Creator Contacts",
    creator_contacts_subtitle: "If you have a question or need help, contact me:",
    contact_phone_whatsapp_label: "☎️ Phone / WhatsApp",
    contact_email_label: "📧 Email",
    contact_facebook_label: "📘 Facebook / Messenger",
    contact_telegram_label: "✈️ Telegram",
    tutorial_title: "📚 Website Tutorial",
    tutorial_subtitle: "Click any question below to see the answer.",
    tutorial_q_publish: "How to publish an account to sell?",
    tutorial_a_publish: "1- Go to the 📤 Sell an Account tab\n2- Purchase selling access for 2,000 IQD\n3- Fill the form with your account details and images\n4- Publish for sale.",
    tutorial_q_buy: "How to buy an account?",
    tutorial_a_buy: "1- Go to the 🛍️ All Accounts tab\n2- Select an account that you like\n3- Click Quick Buy 💳\n4- Then in 📜 Purchase History, change the account's private information\n5- After checking the account and changing all details, click ✅ It's good, I confirm if everything is fine, or click 🚩 Report a problem if there's any issue.",
    tutorial_q_addbalance: "How to add balance?",
    tutorial_a_addbalance: "1- Go to 💸 Add Balance\n2- Choose how you want to pay\n3- Send the money via FastPay/FIB/Asiacell/Korek to the admin/owner's provided phone number\n4- The admin reviews it and tops up your balance.",
    tutorial_q_withdraw: "How to withdraw balance?",
    tutorial_a_withdraw: "1- Go to 🏧 Withdraw Money\n2- Choose how you want to receive the money\n3- Provide your FastPay/FIB/Asiacell/Korek phone number and the amount you want to withdraw\n4- The admin reviews it and sends the money to your number.",
    tutorial_q_favorites: "How do I add an account to my Favorites?",
    tutorial_a_favorites: "1- While browsing 🛍 All Accounts, click the heart ❤️ icon on any listing you like\n2- Find every account you've saved anytime in this tab\n3- Click the heart again to remove it from your favorites\n4- If you like an account cheaper than its price, click the heart and write the price you want in the note, the account owner can see and make the price cheaper only for you.",
    tutorial_q_mylistings: "How do I manage my own listings?",
    tutorial_a_mylistings: "1- This tab 📊 Manage My Listings shows every account you've posted for sale\n2- You can reply anyone who send you a message in chat button and edit the price, description or delete of a listing that hasn't sold yet\n3- Once an item sells, you'll see the buyer's username and the exact time it sold, right here.",
    tutorial_q_transfer: "How do I send balance to someone else?",
    tutorial_a_transfer: "1- Go to 💸 Transfer Balance\n2- Type the exact username of the person you want to send money to\n3- Enter the amount and confirm\n4- The money goes straight into their available balance instantly — this can't be undone, so double-check the username first.",
    tutorial_q_settings: "How do I change my account settings?",
    tutorial_a_settings: "1- Go to ⚙️ Account Settings\n2- Add or change your profile picture\n3- Change your username (your first change is free, changing it again later costs a small fee)\n4- Change your password anytime from here.",
    tutorial_q_adminmessages: "What are Admin Messages?",
    tutorial_a_adminmessages: "1- If the admin sends you a direct message (or adds you to a group about a purchase or a report), you'll find it here\n2- Click on it to open and reply\n3- You'll get a notification whenever there's a new message here.",
    nav_favorites: "❤️ My Favorites",
    logout: "Logout 🚪",
    admin_toggle_on: "View Market 🛒",
    admin_toggle_off: "Admin Control 🛠️",
    buy_now: "Buy Now 💳",
    chat_btn: "💬 Chat",
    view_details: "View Details 🔎",
    view_profile: "View Profile 👤",
    language_switch_to: "کوردی",

    choose_image_default: "Click to choose an image",
    files_selected_suffix: "files selected",
    main_image_badge: "Main Image",
    view_profile_plain: "View Profile",
    time_now: "now",
    time_minutes_ago: "minutes ago",
    time_hours_ago: "hours ago",
    time_days_ago: "days ago",
    status_online: "Online",
    status_offline: "Offline",
    last_active_prefix: "Last active:",

    protected_chat_title: "💬 Protected Chat Between Buyer & Seller",
    protected_chat_subtitle: "Talk directly about this account",
    no_buyer_messages_yet: "No buyer has sent a message yet.",
    buyer_fallback_name: "Buyer",
    back_to_buyer_list: "‹ Back to buyer list",
    no_messages_yet: "No messages here yet, write one to get started...",
    msg_seen: "✓✓ Seen",
    msg_sent: "✓ Sent",
    message_input_placeholder: "Type your message here...",
    send_btn: "Send 🚀",

    my_favorites_title: "❤️ My Favorites",
    loading_ellipsis: "Loading...",
    no_favorites_yet: "You haven't added any accounts to favorites yet.",
    status_available: "Available",
    status_sold: "Sold",
    favorite_note_placeholder: "e.g. I'd like it at 5000...",
    edit_note_suffix: "(Edit)",
    add_note_for_seller: "📝 Add a note for the seller",
    view_btn: "View 🔎",
    remove_heart_btn: "Remove ❤️",

    purchase_history_title: "📜 Purchase History",
    no_accounts_purchased: "No accounts have been purchased.",
    purchased_private_details_label: "🔑 Private details of the purchased account:",
    on_hold_purchase_notice: "⏳ Check the account, and if there's no issue click (Confirm) below so the payment goes straight to the seller. If there's an issue you couldn't resolve with the seller in chat, click (Report Issue) below.",
    payment_released_notice: "✅ Payment for this purchase has been transferred to the seller.",
    purchase_cancelled_notice: "❌ This purchase was cancelled by the admin.",
    chat_short_btn: "💬 Chat",
    waiting_ellipsis: "...Waiting",
    confirm_purchase_btn: "✅ OK, I confirm",
    report_issue_btn: "🚩 Report an Issue",
    review_sent_thanks: "⭐ Your review has been sent, thank you!",
    rate_this_purchase_btn: "⭐ Rate this purchase",

    manage_listings_title: "📊 Manage My Listings",
    no_listings_yet: "You haven't listed any accounts for sale yet.",
    buyer_label: "Buyer:",
    sold_at_prefix: "🕒 Sold at:",
    view_favoriters_btn: "❤️ Favorited By",
    edit_btn: "✏️ Edit",
    delete_post_btn: "Delete Post 🗑️",

    pm_fastpay: "FastPay",
    pm_fib: "First Iraqi Bank (FIB)",
    pm_asiacell_code: "Asiacell",
    pm_korek_code: "Korek",
    pm_asiacell_withdraw: "Asiacell",
    pm_korek_withdraw: "Korek",

    add_funds_title: "💸 Ways to Add Balance",
    send_to_number_prefix: "Send to this number:",
    amount_iqd_placeholder: "Amount (IQD)",
    click_add_receipt_image: "Click to add a receipt image",
    submit_transfer_receipt_btn: "Submit Transfer Receipt",
    fib_white_screenshot_warning: "⚠️ If your FIB screenshot comes out white/blank, that's normal — just write the amount you sent along with your FIB name.",
    fib_name_placeholder: "Write your FIB name",
    click_add_image_optional: "Click to add an image (optional)",
    submit_request_btn: "Submit Request",
    card_5000_discount_notice: "ℹ️ For every 5,000 dinars, you receive 1,000 less (e.g. a 5,000 card gives you 4,000..)",
    card_value_placeholder: "Card value (e.g. 5000, 10000, 15000)",
    amount_received_label: "Amount received:",
    asiacell_code_placeholder: "Enter the Asiacell card code",
    submit_asiacell_code_btn: "Submit Asiacell Code",
    korek_code_placeholder: "Enter the Korek card code",
    submit_korek_code_btn: "Submit Korek Code",
    choose_deposit_method_title: "Choose how to add balance",
    send_pin_code_option: "📇 Send Card PIN Code",
    send_to_number_option: "📱 Send to Phone Number",
    copy_number_btn: "Copy",
    number_copied_label: "Copied!",
    transaction_screenshot_label: "Transaction screenshot",

    withdraw_funds_title: "🏧 Request Withdrawal",
    available_to_withdraw_prefix: "Your available balance to withdraw:",
    no_balance_to_withdraw: "You have no available balance to withdraw.",
    selected_method_prefix: "Selected method:",
    withdraw_amount_label: "Amount to Withdraw (IQD)",
    max_prefix: "Max:",
    phone_number_label: "Phone Number",
    phone_number_placeholder: "Enter your phone number",
    sending_ellipsis: "Sending...",
    submit_withdraw_request_btn: "Submit Withdrawal Request",

    transfer_balance_title: "💸 Transfer Balance to Someone Else",
    available_balance_prefix: "Your available balance:",
    no_balance_to_send: "You have no available balance to send.",
    recipient_username_label: "Recipient's Username",
    recipient_username_placeholder: "Username of the person you're sending balance to",
    transfer_amount_label: "Amount (IQD)",
    checking_ellipsis: "Checking...",
    search_user_btn: "Search User",
    confirm_send_prefix: "Confirm sending",
    confirm_send_to: "to",
    action_irreversible_warning: "⚠️ This action is final and cannot be undone.",
    confirm_yes_send_btn: "✅ Yes, send it",
    go_back_btn: "Go Back >",

    profile_picture_label: "🖼️ Profile Picture",
    click_change_image: "Click to change image",
    uploading_ellipsis: "Uploading...",
    save_image_btn: "Save Image 💾",
    username_field_label: "Username",
    username_field_title: "4-20 characters: English letters, numbers, spaces, _ or -",
    username_hint: "4 to 20 characters. English letters, numbers, spaces, (_) and (-) only.",
    username_cost_hint_prefix: "The first change is free. Later changes deduct",
    username_cost_hint_suffix: "IQD from your balance.",
    change_username_btn: "Change Username",
    change_password_title: "Change Account Password",
    current_password_label: "Current Password",
    new_password_label: "New Password",
    password_hint: "At least 8 characters, and can't be the same as your username.",
    confirm_new_password_label: "Confirm New Password",
    change_password_btn: "Change Password",

    admin_messages_title: "📩 Admin Messages",
    no_messages: "No messages.",
    group_label: "Group",
    message_label: "Message",
    admin_fallback_label: "Admin",
    delete_for_everyone_title: "Delete for everyone",

    countdown_ended: "Ended (ready to use)",
    switch_to_kurdish_title: "Switch to Kurdish",
    notif_tab_chats: "Chats",
    notif_tab_sales: "Sales",
    notif_tab_money: "Money",
    mark_all_as_read: "Mark all as read",
    no_notifications: "No notifications.",
    confirmation_image_alt: "Confirmation image",

    held_funds_list_title: "Held Funds List",
    no_held_funds: "There are no held funds right now.",
    held_account_funds_fallback: "Held account funds",
    amount_label: "Amount:",

    report_about_prefix: "🚩 Report about:",
    report_instructions: "Describe your issue in detail (e.g. the account doesn't work, the password was changed, etc). The admin will see your message and contact you.",
    report_textarea_placeholder: "Write your issue here...",
    evidence_image_label: "Evidence Image (optional)",
    click_add_screenshot_optional: "Click to add a screenshot (optional)",
    uploading_image_ellipsis: "Uploading image...",
    send_report_to_admin_btn: "🚩 Send Report to Admin",

    game_fortnite: "Fortnite",
    game_rainbow6: "Rainbow Six Siege",

    filter_all: "🗂️ All Accounts",
    no_accounts_available: "No accounts are available right now",
    accounts_available_now: "accounts available now",
    special_price_badge: "🎁 Special Price",
    no_description: "No details provided.",
    verified_badge: "✅ Verified Link",
    add_to_favorites: "Add to favorites",
    remove_from_favorites: "Remove from favorites",
    seller_label: "Seller:",
    skins_count_badge_label: "⚡ Skins:",

    account_description_label: "Account Description:",
    no_description_for_post: "No details provided for this listing.",
    account_verification_label: "✅ Account Verification:",
    view_check_at: "🔗 View check on",
    view_full_inventory_image: "View full-size inventory image ↗",
    requested_price_label: "Requested Price:",
    view_who_favorited: "❤️ View who favorited this",

    publish_page_title: "📤 List an Account for Sale",
    seller_pass_inactive: "⚠️ Your seller pass isn't active or has expired.",
    buy_seller_pass_btn: "Buy Seller Pass (2,000 IQD / month) 💳",
    which_game_question: "Account Type?",
    account_title_label: "Account Title",
    account_title_placeholder_r6: "e.g. ubisoft gmail all link zaman",
    account_title_placeholder_fn: "e.g. epic gmail all link zaman",
    sale_price_label: "Sale Price (IQD)",
    sale_price_placeholder: "e.g. 10000",
    total_skins_label: "Total Skins",
    total_skins_placeholder: "e.g. 63",
    account_images_label: "🖼️ Account Images — you can select multiple images",
    choose_images_label: "Click to choose images (multiple)",
    choose_images_hint: "You can select multiple images",
    reorder_images_hint: "◀ ▶ Use these to reorder the images — the first image becomes the main image.",
    or_divider: "— OR —",
    check_link_section_label: "🎯 Account check link:",
    check_link_label: "Check link (only from",
    account_desc_label: "Account Description",
    account_desc_placeholder: "Write details about the account, general information..",
    private_details_label: "🔐 Enter the account's private details (only visible to the buyer after purchase):",
    private_details_placeholder_r6: "Ubisoft email and password, Steam, Xbox, PlayStation… write all the details here.",
    private_details_placeholder_fn: "Epic email and password, Gmail, Xbox, PlayStation… write all the details here.",
    uploading_images_btn: "Uploading images...",
    publish_account_btn: "Publish Account 🚀",

    edit_post_title: "✏️ Edit Listing",
    post_description_label: "Listing Description",
    private_account_details_short: "🔐 Account's Private Details:",
    saving_btn: "Saving...",
    save_changes_btn: "Save Changes 💾",

    user_profile_title: "👤 User Profile",
    profile_not_found: "Profile not found.",
    joined_on_prefix: "📅 Joined on",
    reviews_word: "reviews",
    positive_rating_label: "Positive (4-5★)",
    neutral_rating_label: "Neutral (3★)",
    negative_rating_label: "Negative (1-2★)",
    accounts_sold_label: "Accounts Sold",
    reviews_section_title: "Reviews",
    no_reviews_yet: "No reviews yet.",
    by_prefix: "by",
    a_buyer_fallback: "a buyer",
    auto_review_notice: "🤖 This review was sent automatically 7 days after purchase, since the buyer didn't leave one.",

    review_of_prefix: "⭐ Review:",
    review_comment_placeholder: "Comment (optional)...",
    submit_review_btn: "⭐ Submit Review",

    listing_favoriters_title: "❤️ Who Favorited This Listing",
    no_one_favorited_yet: "No one has favorited this listing yet.",
    already_sent_special_offer: "🎁 You already sent this person a special offer",
    special_price_placeholder: "Special price (e.g. 5000)",
    send_offer_btn: "🎁 Send",

    add_to_favorites_title: "❤️ Add to Favorites",
    favorite_note_hint: "You can leave an optional note for the seller, e.g. \"I'd like it for 6000\"",
    note_optional_placeholder: "Note (optional)...",
    add_heart_btn: "❤️ Add",
    without_note_btn: "Without a note",
    delete_word: "Delete",

    no_messages_send_first: "No messages here yet — send one to start the conversation...",
    send_word: "Send",

    deposit_sent_to_admins: "Your request was sent to the admins, please wait for approval.",
    deposit_saved_telegram_delayed: "Your request was saved, but the alert notification was delayed.",
    asiacell_code_sent_for_check: "Asiacell code sent for verification, please wait for approval.",
    korek_code_sent_for_check: "Korek code sent for verification, please wait for approval.",
    err_card_must_be_5000_multiple: "Card amount must be a multiple of 5000 (e.g. 5000, 10000, 15000...)",
    err_pick_withdraw_method: "Please choose a withdrawal method.",
    err_enter_valid_amount: "Please enter a valid amount.",
    err_enter_phone_number: "Please enter a phone number.",
    success_withdraw_request_sent: "Your withdrawal request was sent, please wait for approval.",
    err_pick_valid_amount: "Please pick a valid amount.",
    err_amount_exceeds_balance: "This amount is more than your available balance",
    err_cant_send_to_self: "You can't send money to yourself.",
    err_username_not_found: "This username wasn't found.",
    transfer_success_suffix: "was successfully sent to",
    alert_error_occurred: "An error occurred:",

    err_price_must_be_thousand: "Price must be a round multiple of 1000 (e.g. 1000, 2000, 5000...)",
    err_at_least_one_image: "Please add at least one image for the account.",
    err_check_link_domain_only: "The verification link is only accepted from:",
    success_account_posted: "The account was posted successfully! 🚀",
  },
};

export default function Home() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all-accounts');

  const [language, setLanguage] = useState('ku');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('site_language');
      if (saved === 'en' || saved === 'ku') setLanguage(saved);
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'add-funds') setDepositShortfallNote(null);
  }, [activeTab]);

  const t = (key) => TRANSLATIONS[language]?.[key] || TRANSLATIONS.ku[key] || key;
  CURRENT_LANG = language;

  const handleToggleLanguage = async () => {
    const next = language === 'ku' ? 'en' : 'ku';
    setLanguage(next);
    window.localStorage.setItem('site_language', next);
    if (session?.user?.id) {
      await supabase.from('profiles').update({ language_preference: next }).eq('id', session.user.id);
    }
  };
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const [availableBalance, setAvailableBalance] = useState(0);
  const [onHoldBalance, setOnHoldBalance] = useState(0);
  const [sellerAccessUntil, setSellerAccessUntil] = useState(null);
  
  const [myPurchasedAccounts, setMyPurchasedAccounts] = useState([]);
  const [mySellingAccounts, setMySellingAccounts] = useState([]);
  const [allMarketplaceItems, setAllMarketplaceItems] = useState([]);
  const [marketplaceGameFilter, setMarketplaceGameFilter] = useState('all');
  const [adminPurchasesHistory, setAdminPurchasesHistory] = useState([]);
  const [holdTransactions, setHoldTransactions] = useState([]); 
  const [showHoldModal, setShowHoldModal] = useState(false); 

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostGame, setNewPostGame] = useState('fortnite');
  const [newPostCheckLink, setNewPostCheckLink] = useState('');
  const [newPostPrice, setNewPostPrice] = useState('');
  const [newPostSkins, setNewPostSkins] = useState('');
  const [newPostDesc, setNewPostDesc] = useState('');
  const [newPostAttachments, setNewPostAttachments] = useState([]); 
  const [unifiedAccountDetails, setUnifiedAccountDetails] = useState(''); 

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatBuyerId, setChatBuyerId] = useState(null);
  const [chatThreads, setChatThreads] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const chatEndRef = useRef(null);
  const markedSeenIdsRef = useRef(new Set());
  const openChatRef = useRef({ accountId: null, buyerId: null });
  const openAdminConversationIdRef = useRef(null);
  const [notifTab, setNotifTab] = useState('chats');
  const pendingChatBuyerId = useRef(null);

  const [showAdminChatModal, setShowAdminChatModal] = useState(false);
  const [adminChatConversationId, setAdminChatConversationId] = useState(null);
  const [adminChatTitle, setAdminChatTitle] = useState('');
  const [adminChatMessages, setAdminChatMessages] = useState([]);
  const [newAdminChatMessage, setNewAdminChatMessage] = useState('');
  const [myAdminConversations, setMyAdminConversations] = useState([]);
  const adminChatEndRef = useRef(null);

  const [editingPost, setEditingPost] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editSkins, setEditSkins] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editUnifiedDetails, setEditUnifiedDetails] = useState('');

  const [allUsers, setAllUsers] = useState([]);
  const [adminTargetUserId, setAdminTargetUserId] = useState('');
  const [adminTopUpAmount, setAdminTopUpAmount] = useState('');
  const [adminWithdrawRequests, setAdminWithdrawRequests] = useState([]);
  const [adminWithdrawProofFiles, setAdminWithdrawProofFiles] = useState({});
  const [adminDepositRequests, setAdminDepositRequests] = useState([]);
  const [rejectModalTarget, setRejectModalTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectSubmitting, setRejectSubmitting] = useState(false);

  const [fastPayAmount, setFastPayAmount] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [asiacellCode, setAsiacellCode] = useState('');
  const [asiacellValue, setAsiacellValue] = useState('');
  const [korekCode, setKorekCode] = useState('');
  const [korekValue, setKorekValue] = useState('');
  const [asiacellSubMethod, setAsiacellSubMethod] = useState(null);
  const [korekSubMethod, setKorekSubMethod] = useState(null);
  const [asiacellNumberAmount, setAsiacellNumberAmount] = useState('');
  const [asiacellNumberReceipt, setAsiacellNumberReceipt] = useState(null);
  const [korekNumberAmount, setKorekNumberAmount] = useState('');
  const [korekNumberReceipt, setKorekNumberReceipt] = useState(null);
  const [fibAmount, setFibAmount] = useState('');
  const [fibReferenceCode, setFibReferenceCode] = useState('');
  const [fibReceiptFile, setFibReceiptFile] = useState(null);
  const [withdrawMethod, setWithdrawMethod] = useState(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawPhoneNumber, setWithdrawPhoneNumber] = useState('');
  const [withdrawMessage, setWithdrawMessage] = useState({ text: '', type: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [cardImgIndex, setCardImgIndex] = useState({});
  
  const [newUsername, setNewUsername] = useState('');
  const [hasChangedUsername, setHasChangedUsername] = useState(false);
  const [currentPassword, setCurrentPassword] = useState(''); 
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [expandedTutorialSection, setExpandedTutorialSection] = useState(null);
  const [depositShortfallNote, setDepositShortfallNote] = useState(null);

  const [paymentMessage, setPaymentMessage] = useState({ text: '', type: '' });
  const [actionMessage, setActionMessage] = useState({ text: '', type: '' });
  const [confirmingPurchaseId, setConfirmingPurchaseId] = useState(null);
  const [reportingPurchase, setReportingPurchase] = useState(null);
  const [reportDescription, setReportDescription] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [adminPurchaseReports, setAdminPurchaseReports] = useState([]);
  const [transferUsername, setTransferUsername] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferRecipient, setTransferRecipient] = useState(null);
  const [transferLookupLoading, setTransferLookupLoading] = useState(false);
  const [transferSubmitting, setTransferSubmitting] = useState(false);
  const [transferMessage, setTransferMessage] = useState({ text: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [myReviewedPurchaseIds, setMyReviewedPurchaseIds] = useState(new Set());
  const [reviewingPurchase, setReviewingPurchase] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [viewingProfile, setViewingProfile] = useState(null);
  const [viewingProfileReviews, setViewingProfileReviews] = useState([]);
  const [profileModalLoading, setProfileModalLoading] = useState(false);
  const [mySellerStats, setMySellerStats] = useState(null);

  const [myFavoriteAccountIds, setMyFavoriteAccountIds] = useState(new Set());
  const [myOffersMap, setMyOffersMap] = useState({});
  const [showListingFavoritesModal, setShowListingFavoritesModal] = useState(false);
  const [listingFavoritesList, setListingFavoritesList] = useState([]);
  const [listingFavoritesAccountId, setListingFavoritesAccountId] = useState(null);
  const [listingOfferedBuyerIds, setListingOfferedBuyerIds] = useState(new Set());
  const [offerAmountByBuyer, setOfferAmountByBuyer] = useState({});
  const [sendingOfferToBuyerId, setSendingOfferToBuyerId] = useState(null);
  const [showFavoriteNoteModal, setShowFavoriteNoteModal] = useState(false);
  const [favoriteNoteAccountId, setFavoriteNoteAccountId] = useState(null);
  const [favoriteNoteTitle, setFavoriteNoteTitle] = useState('');
  const [favoriteNoteText, setFavoriteNoteText] = useState('');
  const [favoriteNoteSubmitting, setFavoriteNoteSubmitting] = useState(false);
  const [myFavoriteListings, setMyFavoriteListings] = useState([]);
  const [myFavoriteListingsLoading, setMyFavoriteListingsLoading] = useState(false);
  const [editingFavoriteNoteId, setEditingFavoriteNoteId] = useState(null);
  const [editingFavoriteNoteText, setEditingFavoriteNoteText] = useState('');

  const [reportEvidenceFile, setReportEvidenceFile] = useState(null);
  const [reportEvidenceUploading, setReportEvidenceUploading] = useState(false);

  const [onlineUserIds, setOnlineUserIds] = useState(new Set());
  const presenceChannelRef = useRef(null);
  const rawPresenceStateRef = useRef({});

  const isUserAdmin = session?.user?.email === ADMIN_EMAIL;
  const isFreeSellingPromoActive = new Date() < FREE_SELLING_PROMO_END;
  const isSellerActive = isFreeSellingPromoActive || (sellerAccessUntil && new Date(sellerAccessUntil) > new Date());

  const fetchUserDataAndMarketplace = async (userId) => {
    if (!userId) return;
    try {
      try {
        await supabase.rpc('release_matured_holds', { target_user_id: userId });
      } catch (e) {
        console.error("RPC hold release sync log fallback:", e);
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('available_balance, on_hold_balance, seller_access_until, avatar_url, avg_rating, review_count, positive_review_count, negative_review_count, accounts_sold_count, created_at, last_seen_at, language_preference')
        .eq('id', userId)
        .maybeSingle();

      if (profileData) {
        setAvailableBalance(Number(profileData.available_balance || 0));
        setOnHoldBalance(Number(profileData.on_hold_balance || 0));
        setSellerAccessUntil(profileData.seller_access_until);
        setAvatarUrl(profileData.avatar_url || null);
        setMySellerStats(profileData);
        if (profileData.language_preference && (profileData.language_preference === 'en' || profileData.language_preference === 'ku')) {
          setLanguage((current) => {
            if (current !== profileData.language_preference) {
              window.localStorage.setItem('site_language', profileData.language_preference);
              return profileData.language_preference;
            }
            return current;
          });
        }
      }

      const { data: marketplace } = await supabase
        .from('marketplace_accounts')
        .select('id, seller_id, seller_username, seller_email, seller_avatar_url, seller_avg_rating, seller_review_count, seller_last_seen_at, game, title, price, original_price, skins_count, description, image_urls, image_url, inventory_check_link, inventory_image_url, status, created_at')
        .eq('status', 'available')
        .order('created_at', { ascending: false });
      setAllMarketplaceItems(marketplace || []);

      const { data: purchases } = await supabase
        .from('purchased_items')
        .select('*, marketplace_accounts(description, seller_username, seller_email)')
        .eq('buyer_id', userId)
        .order('purchased_at', { ascending: false });
      setMyPurchasedAccounts(purchases || []);

      const { data: selling } = await supabase
        .from('marketplace_accounts')
        .select('*, marketplace_account_credentials(unified_details)')
        .eq('seller_id', userId);
      setMySellingAccounts(selling || []);

      const { data: holds } = await supabase
        .from('purchased_items')
        .select('*')
        .eq('seller_id', userId)
        .order('purchased_at', { ascending: false });
      setHoldTransactions(holds || []);

      const { data: notifs } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30);
      setNotifications(notifs || []);

      const { data: favs } = await supabase
        .from('favorites')
        .select('account_id')
        .eq('user_id', userId);
      setMyFavoriteAccountIds(new Set((favs || []).map(f => f.account_id)));

      const { data: offers } = await supabase
        .from('seller_offers')
        .select('account_id, offer_price')
        .eq('buyer_id', userId);
      const offersMap = {};
      (offers || []).forEach(o => { offersMap[o.account_id] = Number(o.offer_price); });
      setMyOffersMap(offersMap);

      const { data: myReviews } = await supabase
        .from('reviews')
        .select('purchase_id')
        .eq('buyer_id', userId);
      setMyReviewedPurchaseIds(new Set((myReviews || []).map(r => r.purchase_id)));

    } catch (err) {
      console.error("Data Fetch System failure:", err);
    }
  };

  useEffect(() => {
    let sessionResolved = false;

    const safetyTimeout = setTimeout(() => {
      if (!sessionResolved) {
        console.warn("Session check took too long — showing UI anyway.");
        setLoading(false);
      }
    }, 6000);

    const resetAllLocalStates = () => {
      setAvailableBalance(0);
      setOnHoldBalance(0);
      setSellerAccessUntil(null);
      setMyPurchasedAccounts([]);
      setMySellingAccounts([]);
      setNewUsername('');
      setHasChangedUsername(false);
    };

    const checkSession = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (currentSession?.user) {
          setSession(currentSession);
          setNewUsername(currentSession.user.user_metadata?.username || '');
          setHasChangedUsername(currentSession.user.user_metadata?.username_changed || false);
          fetchUserDataAndMarketplace(currentSession.user.id);
        } else {
          resetAllLocalStates();
        }
      } catch (err) {
        console.error("Session check failed:", err);
      } finally {
        sessionResolved = true;
        clearTimeout(safetyTimeout);
        setLoading(false);
      }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (currentSession?.user) {
        setSession(currentSession);
        setNewUsername(currentSession.user.user_metadata?.username || '');
        setHasChangedUsername(currentSession.user.user_metadata?.username_changed || false);
        fetchUserDataAndMarketplace(currentSession.user.id);
      } else {
        setSession(null);
        setIsAdminMode(false);
        resetAllLocalStates();
      }
      sessionResolved = true;
      clearTimeout(safetyTimeout);
      setLoading(false);
    });
    return () => { subscription.unsubscribe(); clearTimeout(safetyTimeout); };
  }, []);

  useEffect(() => {
    if (!selectedProduct) { setChatBuyerId(null); setChatThreads([]); return; }

    if (selectedProduct.seller_id && selectedProduct.seller_id === session?.user?.id) {
      const jumpToBuyerId = pendingChatBuyerId.current;
      pendingChatBuyerId.current = null;
      setChatBuyerId(jumpToBuyerId || null);
      const fetchThreads = async () => {
        const { data } = await supabase
          .from('product_chats')
          .select('buyer_id, sender_username, sender_email, sender_avatar_url, message_text, created_at')
          .eq('account_id', selectedProduct.id)
          .not('buyer_id', 'is', null)
          .order('created_at', { ascending: false });

        const seen = new Set();
        const threads = [];
        (data || []).forEach(m => {
          if (!seen.has(m.buyer_id)) { seen.add(m.buyer_id); threads.push(m); }
        });
        setChatThreads(threads);
      };
      fetchThreads();
    } else {
      setChatBuyerId(session?.user?.id || null);
    }
  }, [selectedProduct]);

  const markNotificationsRead = async (ids) => {
    if (!ids || ids.length === 0) return;
    const readAt = new Date().toISOString();
    setNotifications((prev) => prev.map(n => ids.includes(n.id) ? { ...n, is_read: true, read_at: readAt } : n));
    const { error } = await supabase.from('notifications').update({ is_read: true, read_at: readAt }).in('id', ids);
    if (error) {
      console.error('Failed to mark notifications as read:', error.message);
      setNotifications((prev) => prev.map(n => ids.includes(n.id) ? { ...n, is_read: false, read_at: null } : n));
    }
  };

  useEffect(() => {
    openChatRef.current = { accountId: selectedProduct?.id || null, buyerId: chatBuyerId || null };
    if (!selectedProduct || !chatBuyerId) return;

    const matching = notifications.filter(
      n => !n.is_read && n.type === 'chat_message' && n.account_id === selectedProduct.id && n.buyer_id === chatBuyerId
    );
    if (matching.length === 0) return;
    markNotificationsRead(matching.map(n => n.id));
  }, [selectedProduct, chatBuyerId, notifications]);

  useEffect(() => {
    openAdminConversationIdRef.current = showAdminChatModal ? adminChatConversationId : null;
    if (!showAdminChatModal || !adminChatConversationId) return;

    const matching = notifications.filter(n => !n.is_read && n.conversation_id === adminChatConversationId);
    if (matching.length === 0) return;
    markNotificationsRead(matching.map(n => n.id));
  }, [showAdminChatModal, adminChatConversationId, notifications]);

  useEffect(() => {
    if (!selectedProduct || !chatBuyerId) { setChatMessages([]); return; }
    markedSeenIdsRef.current = new Set();

    const fetchChatLog = async () => {
      const { data } = await supabase
        .from('product_chats')
        .select('*')
        .eq('account_id', selectedProduct.id)
        .eq('buyer_id', chatBuyerId)
        .order('created_at', { ascending: true });
      setChatMessages(data || []);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };

    fetchChatLog();

    const channel = supabase
      .channel(`chat:${selectedProduct.id}:${chatBuyerId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'product_chats', filter: `account_id=eq.${selectedProduct.id}` },
        (payload) => {
          if (payload.new.buyer_id !== chatBuyerId) return;
          setChatMessages((prev) => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]);
          setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'product_chats', filter: `account_id=eq.${selectedProduct.id}` },
        (payload) => {
          if (payload.new.buyer_id !== chatBuyerId) return;
          setChatMessages((prev) => prev.map(m => m.id === payload.new.id ? { ...m, is_seen: payload.new.is_seen } : m));
        }
      ).subscribe();

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from('product_chats')
        .select('*')
        .eq('account_id', selectedProduct.id)
        .eq('buyer_id', chatBuyerId)
        .order('created_at', { ascending: true });
      if (!data) return;

      setChatMessages((prev) => {
        if (prev.length !== data.length) return data;
        const changed = data.some((m, i) => prev[i]?.id !== m.id || prev[i]?.is_seen !== m.is_seen);
        return changed ? data : prev;
      });
    }, 2000);

    return () => { supabase.removeChannel(channel); clearInterval(pollInterval); };
  }, [selectedProduct, chatBuyerId]);

  useEffect(() => {
    if (!selectedProduct || !chatBuyerId || !session?.user?.id || chatMessages.length === 0) return;

    const toMark = chatMessages.filter(
      m => m.sender_id !== session.user.id && !m.is_seen && !markedSeenIdsRef.current.has(m.id)
    );
    if (toMark.length === 0) return;

    toMark.forEach(m => markedSeenIdsRef.current.add(m.id));

    (async () => {
      const { error } = await supabase
        .from('product_chats')
        .update({ is_seen: true })
        .in('id', toMark.map(m => m.id));
      if (error) {
        console.error('Failed to mark messages as seen:', error.message);
      } else {
        setChatMessages((prev) => prev.map(m => toMark.some(t => t.id === m.id) ? { ...m, is_seen: true } : m));
      }
    })();
  }, [chatMessages, selectedProduct, chatBuyerId, session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const channel = supabase
      .channel(`notifications:${session.user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${session.user.id}` },
        (payload) => {
          setNotifications((prev) => prev.some(n => n.id === payload.new.id) ? prev : [payload.new, ...prev]);
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const channel = supabase
      .channel(`profile-balance:${session.user.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${session.user.id}` },
        (payload) => {
          if (payload.new.available_balance !== undefined) setAvailableBalance(Number(payload.new.available_balance || 0));
          if (payload.new.on_hold_balance !== undefined) setOnHoldBalance(Number(payload.new.on_hold_balance || 0));
          if (payload.new.avatar_url !== undefined) setAvatarUrl(payload.new.avatar_url || null);
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const channel = supabase
      .channel('marketplace-listings-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'marketplace_accounts' },
        (payload) => {
          if (payload.new.status === 'available') {
            setAllMarketplaceItems((prev) => prev.some(i => i.id === payload.new.id) ? prev : [payload.new, ...prev]);
          }
        }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'marketplace_accounts' },
        (payload) => {
          setAllMarketplaceItems((prev) => {
            if (payload.new.status !== 'available') {
              return prev.filter(i => i.id !== payload.new.id);
            }
            return prev.map(i => i.id === payload.new.id ? { ...i, ...payload.new } : i);
          });
        }
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'marketplace_accounts' },
        (payload) => {
          setAllMarketplaceItems((prev) => prev.filter(i => i.id !== payload.old.id));
        }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [session?.user?.id]);

  const PRESENCE_STALE_MS = 12000;
  const PRESENCE_REFRESH_MS = 5000;

  const recomputeOnlineFromPresence = () => {
    const channel = presenceChannelRef.current;
    if (!channel) return;
    rawPresenceStateRef.current = channel.presenceState();
    const state = rawPresenceStateRef.current;
    const now = Date.now();
    const trulyOnline = new Set();
    for (const [userId, entries] of Object.entries(state)) {
      const latest = entries?.[0]?.online_at ? new Date(entries[0].online_at).getTime() : 0;
      if (now - latest < PRESENCE_STALE_MS) trulyOnline.add(userId);
    }
    setOnlineUserIds(trulyOnline);
  };

  useEffect(() => {
    if (!session?.user?.id) return;
    let refreshInterval = null;
    let rejoinTimeout = null;
    let retryTimeout = null;

    const teardownChannel = () => {
      if (refreshInterval) { clearInterval(refreshInterval); refreshInterval = null; }
      if (rejoinTimeout) { clearTimeout(rejoinTimeout); rejoinTimeout = null; }
      if (retryTimeout) { clearTimeout(retryTimeout); retryTimeout = null; }
      if (presenceChannelRef.current) {
        supabase.removeChannel(presenceChannelRef.current);
        presenceChannelRef.current = null;
      }
    };

    // Written by Mohammed Farhad
    // Written by Mohammed Farhad

    const connectChannel = () => {
      const channel = supabase.channel('online-users', {
        config: { presence: { key: session.user.id } }
      });
      presenceChannelRef.current = channel;

      channel
        .on('presence', { event: 'sync' }, recomputeOnlineFromPresence)
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await channel.track({ online_at: new Date().toISOString() });
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            if (presenceChannelRef.current === channel && document.visibilityState === 'visible') {
              retryTimeout = setTimeout(() => {
                if (document.visibilityState === 'visible') { teardownChannel(); connectChannel(); }
              }, 1000);
            }
          }
        });

      refreshInterval = setInterval(() => {
        if (document.visibilityState === 'visible' && presenceChannelRef.current) {
          presenceChannelRef.current.track({ online_at: new Date().toISOString() });
        }
      }, PRESENCE_REFRESH_MS);
    };

    const joinFreshChannel = () => {
      teardownChannel();
      rejoinTimeout = setTimeout(connectChannel, 150);
    };

    if (document.visibilityState === 'visible') joinFreshChannel();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        joinFreshChannel();
      } else {
        teardownChannel();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handlePageShow = (event) => {
      if (event.persisted && document.visibilityState === 'visible') {
        joinFreshChannel();
      }
    };
    window.addEventListener('pageshow', handlePageShow);

    const staleCheckInterval = setInterval(recomputeOnlineFromPresence, 3000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
      clearInterval(staleCheckInterval);
      teardownChannel();
    };
  }, [session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const beat = async () => {
      await supabase.from('profiles').update({ last_seen_at: new Date().toISOString() }).eq('id', session.user.id);
    };
    beat();
    const interval = setInterval(() => { if (document.visibilityState === 'visible') beat(); }, 45000);
    document.addEventListener('visibilitychange', beat);
    const handlePageShow = (event) => { if (event.persisted) beat(); };
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', beat);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [session?.user?.id]);

  useEffect(() => {
    if (activeTab === 'admin-messages') fetchMyAdminConversations();
  }, [activeTab, session?.user?.id]);

  useEffect(() => {
    if (activeTab === 'my-favorites') fetchMyFavoriteListings();
  }, [activeTab, session?.user?.id]);

  const handleMarkAllNotificationsRead = async () => {
    const unread = notifications.filter(n => !n.is_read && notifGroupOf(n) === notifTab);
    if (unread.length === 0) return;
    await markNotificationsRead(unread.map(n => n.id));
  };

  const handleNotificationClick = async (n) => {
    setShowNotifications(false);

    if (!n.is_read) {
      await markNotificationsRead([n.id]);
    }

    if (n.conversation_id) {
      const { data: conv } = await supabase
        .from('admin_conversations')
        .select('*')
        .eq('id', n.conversation_id)
        .maybeSingle();
      if (conv) {
        setAdminChatConversationId(conv.id);
        setAdminChatTitle(conv.title || (conv.is_group ? t('group_label') : t('message_label')));
        setShowAdminChatModal(true);
      }
      return;
    }

    if (!n.account_id) return;

    const { data: item } = await supabase
      .from('marketplace_accounts')
      .select('*')
      .eq('id', n.account_id)
      .maybeSingle();

    if (!item) {
      alert(t("alert_account_no_longer_available"));
      return;
    }

    if (n.buyer_id) pendingChatBuyerId.current = n.buyer_id;
    setSelectedProduct(item);
  };

  const NOTIF_GROUPS = {
    chats: ['chat_message', 'admin_message'],
    sales: ['sale', 'sold', 'purchase_report', 'account_reported', 'report_resolved'],
    money: ['withdraw_paid', 'hold_released', 'deposit_confirmed', 'released', 'buyer_confirmed_release', 'balance_transfer_sent', 'balance_transfer_received', 'deposit_rejected', 'withdraw_rejected'],
  };
  const notifGroupOf = (n) => {
    if (NOTIF_GROUPS.chats.includes(n.type)) return 'chats';
    if (NOTIF_GROUPS.sales.includes(n.type)) return 'sales';
    if (NOTIF_GROUPS.money.includes(n.type)) return 'money';
    return 'chats';
  };

  const visibleNotifications = notifications.filter(n => {
    if (!n.is_read) return true;
    if (!n.read_at) return true;
    return (Date.now() - new Date(n.read_at).getTime()) < 24 * 60 * 60 * 1000;
  });
  const visibleNotificationsForTab = visibleNotifications.filter(n => notifGroupOf(n) === notifTab);

  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!newChatMessage.trim() || !selectedProduct || !chatBuyerId) return;

    const senderName = session.user.user_metadata?.username || session.user.email.split('@')[0];
    const messageText = newChatMessage.trim();
    setNewChatMessage('');

    const { data: inserted, error } = await supabase.from('product_chats').insert([{
      account_id: selectedProduct.id,
      buyer_id: chatBuyerId,
      sender_id: session.user.id,
      sender_email: session.user.email,
      sender_username: senderName,
      sender_avatar_url: avatarUrl || null,
      message_text: messageText
    }]).select('*').single();

    if (error) {
      alert("Error: " + error.message);
      return;
    }

    if (inserted) {
      setChatMessages((prev) => prev.some(m => m.id === inserted.id) ? prev : [...prev, inserted]);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const openOrCreateDirectAdminChat = async (targetUserId, targetLabel) => {
    if (!isUserAdmin || !targetUserId) return;
    try {
      const { data: existing } = await supabase
        .from('admin_conversations')
        .select('*')
        .eq('is_group', false)
        .contains('participants', [targetUserId]);

      const match = (existing || []).find(c => c.participants.length === 2 && c.participants.includes(session.user.id));

      let conversationId = match?.id;
      if (!conversationId) {
        const { data: created, error: createError } = await supabase
          .from('admin_conversations')
          .insert([{ participants: [session.user.id, targetUserId], is_group: false, title: targetLabel, created_by: session.user.id }])
          .select('id')
          .single();
        if (createError) throw createError;
        conversationId = created.id;
      }

      setAdminChatConversationId(conversationId);
      setAdminChatTitle(targetLabel);
      setShowAdminChatModal(true);
    } catch (err) {
      alert(t("alert_error_opening_chat") + " " + err.message);
    }
  };

  const createAdminGroupChat = async (buyerId, sellerId, label) => {
    if (!isUserAdmin) return;
    try {
      const { data: created, error: createError } = await supabase
        .from('admin_conversations')
        .insert([{ participants: [session.user.id, buyerId, sellerId], is_group: true, title: label, created_by: session.user.id }])
        .select('id')
        .single();
      if (createError) throw createError;

      setAdminChatConversationId(created.id);
      setAdminChatTitle(label);
      setShowAdminChatModal(true);
    } catch (err) {
      alert(t("alert_error_creating_group") + " " + err.message);
    }
  };

  const handleDeleteAdminConversation = async (conversationId) => {
    if (!isUserAdmin) return;
    if (!confirm(t("confirm_delete_conversation"))) return;
    try {
      const { error: msgError } = await supabase.from('admin_messages').delete().eq('conversation_id', conversationId);
      if (msgError) throw msgError;

      await supabase.from('notifications').delete().eq('conversation_id', conversationId);

      const { error: convError } = await supabase.from('admin_conversations').delete().eq('id', conversationId);
      if (convError) throw convError;

      setMyAdminConversations((prev) => prev.filter(c => c.id !== conversationId));
      setNotifications((prev) => prev.filter(n => n.conversation_id !== conversationId));
      if (adminChatConversationId === conversationId) {
        setShowAdminChatModal(false);
        setAdminChatConversationId(null);
        setAdminChatMessages([]);
      }
    } catch (err) {
      alert(t("alert_error_deleting_conversation") + " " + err.message);
    }
  };

  const handleSendAdminChatMessage = async (e) => {
    e.preventDefault();
    if (!newAdminChatMessage.trim() || !adminChatConversationId) return;

    const senderName = session.user.user_metadata?.username || session.user.email.split('@')[0];
    const messageText = newAdminChatMessage.trim();
    setNewAdminChatMessage('');

    const { data: inserted, error } = await supabase.from('admin_messages').insert([{
      conversation_id: adminChatConversationId,
      sender_id: session.user.id,
      sender_username: senderName,
      sender_email: session.user.email,
      sender_avatar_url: avatarUrl || null,
      message_text: messageText
    }]).select('*').single();

    if (error) {
      alert("Error: " + error.message);
      return;
    }

    if (inserted) {
      setAdminChatMessages((prev) => prev.some(m => m.id === inserted.id) ? prev : [...prev, inserted]);
      setTimeout(() => adminChatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  useEffect(() => {
    if (!showAdminChatModal || !adminChatConversationId) { setAdminChatMessages([]); return; }

    const fetchAdminChatLog = async () => {
      const { data } = await supabase
        .from('admin_messages')
        .select('*')
        .eq('conversation_id', adminChatConversationId)
        .order('created_at', { ascending: true });
      setAdminChatMessages(data || []);
      setTimeout(() => adminChatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };
    fetchAdminChatLog();

    const unreadForThisConvo = notifications.filter(n => !n.is_read && n.conversation_id === adminChatConversationId);
    markNotificationsRead(unreadForThisConvo.map(n => n.id));

    const channel = supabase
      .channel(`admin-chat:${adminChatConversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'admin_messages', filter: `conversation_id=eq.${adminChatConversationId}` },
        (payload) => {
          setAdminChatMessages((prev) => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]);
          setTimeout(() => adminChatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
      ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [showAdminChatModal, adminChatConversationId]);

  const fetchMyAdminConversations = async () => {
    if (!session?.user?.id) return;
    const { data } = await supabase
      .from('admin_conversations')
      .select('*')
      .contains('participants', [session.user.id])
      .order('created_at', { ascending: false });
    setMyAdminConversations(data || []);
  };

  const escapeHtml = (str) => String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const sendTelegramNotification = async (messageText, imageFile = null) => {
    try {
      let response;
      if (imageFile) {
        const formData = new FormData();
        formData.append('photo', imageFile);
        formData.append('message', messageText);

        response = await fetch('/api/telegram', {
          method: 'POST',
          body: formData
        });
      } else {
        response = await fetch('/api/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: messageText })
        });
      }
      if (!response.ok) {
        console.error("Telegram notification rejected:", await response.text().catch(() => ''));
        return false;
      }
      return true;
    } catch (err) {
      console.error("Secure notification transfer failed:", err);
      return false;
    }
  };

  const redirectToAddFundsForShortfall = (requiredAmount, purposeLabel) => {
    const shortfall = Math.max(Number(requiredAmount) - availableBalance, 0);
    setDepositShortfallNote({ amount: shortfall, purpose: purposeLabel });
    setSelectedProduct(null);
    setActiveTab('add-funds');
  };

  const handleBuySellerPass = async () => {
    if (availableBalance < SELLER_PASS_COST) {
      redirectToAddFundsForShortfall(SELLER_PASS_COST, t('seller_pass_purpose_label'));
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.rpc('purchase_seller_pass', {
        target_user_id: session.user.id,
        pass_cost: SELLER_PASS_COST
      });
      if (error) throw error;
      alert(t("alert_seller_pass_activated"));
      await fetchUserDataAndMarketplace(session.user.id);
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadAttachmentsAndGetUrls = async () => {
    const uploadedUrls = [];
    if (!newPostAttachments || newPostAttachments.length === 0) return uploadedUrls;
    
    for (let i = 0; i < newPostAttachments.length; i++) {
      const file = newPostAttachments[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}-${Date.now()}-${i}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('account_showcases')
        .upload(fileName, file);

      if (uploadError) {
        throw new Error(`Image upload failed: ${uploadError.message}`);
      }

      const { data } = supabase.storage.from('account_showcases').getPublicUrl(fileName);
      if (data?.publicUrl) uploadedUrls.push(data.publicUrl);
    }
    return uploadedUrls;
  };

  const GAMES = {
    fortnite: { label: t('game_fortnite'), emoji: '🎮' },
    rainbow6: { label: t('game_rainbow6'), emoji: '🎯' },
  };
  const SIEGE_CHECK_DOMAIN = 'siegeskins.dev';
  const isValidSiegeCheckLink = (url) => {
    try {
      const u = new URL(url.trim());
      return (u.protocol === 'http:' || u.protocol === 'https:') &&
        (u.hostname === SIEGE_CHECK_DOMAIN || u.hostname === `www.${SIEGE_CHECK_DOMAIN}`);
    } catch {
      return false;
    }
  };

  const isValidThousandPrice = (value) => {
    const num = Number(value);
    return Number.isFinite(num) && num >= 1000 && num % 1000 === 0;
  };

  const handlePostAccount = async (e) => {
    e.preventDefault();
    if (!isSellerActive) return;
    if (!isValidThousandPrice(newPostPrice)) {
      setActionMessage({ text: t('err_price_must_be_thousand'), type: 'error' });
      return;
    }
    if (newPostAttachments.length === 0) {
      setActionMessage({ text: t('err_at_least_one_image'), type: 'error' });
      return;
    }

    const trimmedCheckLink = newPostCheckLink.trim();
    if (newPostGame === 'rainbow6' && trimmedCheckLink && !isValidSiegeCheckLink(trimmedCheckLink)) {
      setActionMessage({ text: `${t('err_check_link_domain_only')} ${SIEGE_CHECK_DOMAIN}`, type: 'error' });
      return;
    }

    setIsSubmitting(true);

    try {
      const imageArrayUrls = await uploadAttachmentsAndGetUrls();

      const { data: inserted, error } = await supabase.from('marketplace_accounts').insert([{
        seller_id: session.user.id,
        seller_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        seller_email: session.user.email,
        seller_avatar_url: avatarUrl || null,
        seller_avg_rating: mySellerStats?.avg_rating || 0,
        seller_review_count: mySellerStats?.review_count || 0,
        seller_last_seen_at: new Date().toISOString(),
        game: newPostGame,
        title: newPostTitle,
        price: Number(newPostPrice),
        original_price: Number(newPostPrice),
        skins_count: newPostGame === 'rainbow6' ? 0 : Number(newPostSkins),
        description: newPostDesc,
        image_urls: imageArrayUrls, 
        image_url: imageArrayUrls[0] || '', 
        inventory_check_link: newPostGame === 'rainbow6' ? (trimmedCheckLink || null) : null,
        inventory_image_url: null,
        status: 'available'
      }]).select('id').single();

      if (error) throw error;

      const { error: credError } = await supabase.from('marketplace_account_credentials').insert([{
        account_id: inserted.id,
        unified_details: unifiedAccountDetails,
      }]);
      if (credError) throw credError;

      setActionMessage({ text: t('success_account_posted'), type: 'success' });
      setNewPostTitle(''); setNewPostPrice(''); setNewPostSkins(''); setNewPostDesc('');
      setNewPostAttachments([]); setUnifiedAccountDetails('');
      setNewPostGame('fortnite'); setNewPostCheckLink('');
      await fetchUserDataAndMarketplace(session.user.id);
    } catch (err) {
      setActionMessage({ text: err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBuyAccount = async (accountId) => {
    if (selectedProduct && Number(selectedProduct.price) > availableBalance) {
      redirectToAddFundsForShortfall(selectedProduct.price, selectedProduct.title || t('this_account_purpose_label'));
      return;
    }
    if (!confirm(t("confirm_buy_account"))) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase.rpc('buy_marketplace_account', {
        target_account_id: accountId,
        buyer_user_id: session.user.id
      });
      if (error) throw error;

      const { data: refreshedAccount } = await supabase
        .from('marketplace_accounts')
        .select('status')
        .eq('id', accountId)
        .maybeSingle();

      const { data: newPurchase } = await supabase
        .from('purchased_items')
        .select('id')
        .eq('account_id', accountId)
        .eq('buyer_id', session.user.id)
        .order('purchased_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (refreshedAccount?.status !== 'sold' || !newPurchase) {
        throw new Error(t("err_purchase_not_completed_db"));
      }

      alert(t("alert_purchase_successful"));
      setSelectedProduct(null);
      setActiveTab('purchased-history');
      await fetchUserDataAndMarketplace(session.user.id);
    } catch (err) {
      alert(t("alert_purchase_failed") + " " + err.message);
      await fetchUserDataAndMarketplace(session.user.id);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditPost = (item) => {
    if (item.status === 'sold') return;
    setEditingPost(item);
    setEditTitle(item.title || '');
    setEditPrice(item.price || '');
    setEditSkins(item.skins_count || '');
    setEditDesc(item.description || '');
    setEditUnifiedDetails(item.marketplace_account_credentials?.unified_details || '');
  };

  const handleUpdatePost = async (e) => {
    e.preventDefault();
    if (!editingPost) return;
    if (!isValidThousandPrice(editPrice)) {
      alert(t("err_price_must_be_thousand"));
      return;
    }
    setIsSubmitting(true);
    try {
      const { error, count } = await supabase
        .from('marketplace_accounts')
        .update({
          title: editTitle,
          price: Number(editPrice),
          skins_count: editingPost.game === 'rainbow6' ? 0 : Number(editSkins),
          description: editDesc,
        }, { count: 'exact' })
        .eq('id', editingPost.id)
        .eq('seller_id', session.user.id)
        .eq('status', 'available');

      if (error) throw error;
      if (count === 0) {
        alert(t("alert_cannot_edit_maybe_sold"));
        setIsSubmitting(false);
        return;
      }

      const { error: credError } = await supabase
        .from('marketplace_account_credentials')
        .update({ unified_details: editUnifiedDetails })
        .eq('account_id', editingPost.id);
      if (credError) throw credError;
      setEditingPost(null);
      await fetchUserDataAndMarketplace(session.user.id);
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePost = async (accountId) => {
    if (!confirm(t("confirm_delete_post"))) return;
    const { error, count } = await supabase
      .from('marketplace_accounts')
      .delete({ count: 'exact' })
      .eq('id', accountId)
      .eq('seller_id', session.user.id)
      .eq('status', 'available');

    if (error) {
      alert(t("alert_error_occurred") + " " + error.message);
      return;
    }
    if (count === 0) {
      alert(t("alert_cannot_delete_maybe_sold"));
    }
    await fetchUserDataAndMarketplace(session.user.id);
  };

  const handleConfirmPurchaseReceived = async (purchaseId) => {
    if (!confirm(t("confirm_account_working"))) return;
    setConfirmingPurchaseId(purchaseId);
    try {
      const { data, error } = await supabase.rpc('confirm_purchase_received', { purchase_id: purchaseId });
      if (error) throw error;
      await fetchUserDataAndMarketplace(session.user.id);

      const status = data?.[0]?.status;
      if (status === 'already_released') {
        alert(t("alert_seller_already_paid"));
      } else {
        alert(t("alert_payment_transferred_thanks"));
      }
      const justConfirmed = myPurchasedAccounts.find(p => p.id === purchaseId);
      if (justConfirmed && !myReviewedPurchaseIds.has(purchaseId)) {
        openReviewModal(justConfirmed);
      }
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setConfirmingPurchaseId(null);
    }
  };

  const openReviewModal = (purchase) => {
    setReviewingPurchase(purchase);
    setReviewRating(5);
    setReviewComment('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewingPurchase) return;
    setReviewSubmitting(true);
    try {
      const { error } = await supabase.rpc('submit_review', {
        p_purchase_id: reviewingPurchase.id,
        p_rating: reviewRating,
        p_comment: reviewComment.trim() || null
      });
      if (error) throw error;
      setMyReviewedPurchaseIds(prev => new Set([...prev, reviewingPurchase.id]));
      alert(t("alert_thanks_for_review"));
      setReviewingPurchase(null);
    } catch (err) {
      if (err.message?.includes('ALREADY_REVIEWED')) {
        alert(t("alert_already_reviewed"));
        setMyReviewedPurchaseIds(prev => new Set([...prev, reviewingPurchase.id]));
        setReviewingPurchase(null);
      } else {
        alert(t("alert_error_occurred") + " " + err.message);
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const openProfileModal = async (userId) => {
    if (!userId) return;
    setShowProfileModal(true);
    setProfileModalLoading(true);
    setViewingProfile(null);
    setViewingProfileReviews([]);
    try {
      const { data: profileRows, error: profileErr } = await supabase.rpc('get_public_profile', { target_user_id: userId });
      if (profileErr) throw profileErr;
      setViewingProfile(profileRows?.[0] || null);

      const { data: reviewRows } = await supabase
        .from('reviews')
        .select('*')
        .eq('seller_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      setViewingProfileReviews(reviewRows || []);
    } catch (err) {
      alert(t("alert_error_loading_profile") + " " + err.message);
    } finally {
      setProfileModalLoading(false);
    }
  };

  const toggleFavorite = async (accountId, title) => {
    if (!session?.user?.id) return;
    const alreadyFav = myFavoriteAccountIds.has(accountId);
    if (alreadyFav) {
      try {
        const { error } = await supabase.from('favorites').delete().eq('user_id', session.user.id).eq('account_id', accountId);
        if (error) throw error;
        setMyFavoriteAccountIds(prev => { const next = new Set(prev); next.delete(accountId); return next; });
        setMyFavoriteListings(prev => prev.filter(f => f.account_id !== accountId));
      } catch (err) {
        alert(t("alert_error_occurred") + " " + err.message);
      }
      return;
    }
    setFavoriteNoteAccountId(accountId);
    setFavoriteNoteTitle(title || '');
    setFavoriteNoteText('');
    setShowFavoriteNoteModal(true);
  };

  const confirmAddFavorite = async () => {
    if (!favoriteNoteAccountId || !session?.user?.id) return;
    setFavoriteNoteSubmitting(true);
    try {
      const { error } = await supabase.from('favorites').insert([{
        user_id: session.user.id,
        account_id: favoriteNoteAccountId,
        note: favoriteNoteText.trim() || null
      }]);
      if (error) throw error;
      setMyFavoriteAccountIds(prev => new Set([...prev, favoriteNoteAccountId]));
      setShowFavoriteNoteModal(false);
      setFavoriteNoteAccountId(null);
      setFavoriteNoteText('');
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setFavoriteNoteSubmitting(false);
    }
  };

  const fetchMyFavoriteListings = async () => {
    if (!session?.user?.id) return;
    setMyFavoriteListingsLoading(true);
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('id, account_id, note, created_at, marketplace_accounts(*)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setMyFavoriteListings(data || []);
    } catch (err) {
      console.error('fetchMyFavoriteListings failed:', err);
    } finally {
      setMyFavoriteListingsLoading(false);
    }
  };

  const handleUpdateFavoriteNote = async (favoriteId) => {
    try {
      const { error } = await supabase.from('favorites').update({ note: editingFavoriteNoteText.trim() || null }).eq('id', favoriteId);
      if (error) throw error;
      setMyFavoriteListings(prev => prev.map(f => f.id === favoriteId ? { ...f, note: editingFavoriteNoteText.trim() || null } : f));
      setEditingFavoriteNoteId(null);
      setEditingFavoriteNoteText('');
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    }
  };

  const openListingFavorites = async (accountId) => {
    setListingFavoritesAccountId(accountId);
    setShowListingFavoritesModal(true);
    setListingFavoritesList([]);
    setListingOfferedBuyerIds(new Set());
    try {
      const { data: favRows, error: favErr } = await supabase
        .from('favorites')
        .select('user_id, buyer_username, buyer_avatar_url, note, created_at')
        .eq('account_id', accountId)
        .order('created_at', { ascending: false });
      if (favErr) throw favErr;
      setListingFavoritesList(favRows || []);

      const { data: offerRows } = await supabase
        .from('seller_offers')
        .select('buyer_id')
        .eq('account_id', accountId);
      setListingOfferedBuyerIds(new Set((offerRows || []).map(o => o.buyer_id)));
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    }
  };

  const handleSendOffer = async (buyerId) => {
    const raw = offerAmountByBuyer[buyerId];
    const amount = Number(raw);
    if (!isValidThousandPrice(raw)) {
      alert(t("err_offer_price_must_be_thousand"));
      return;
    }
    setSendingOfferToBuyerId(buyerId);
    try {
      const { error } = await supabase.rpc('send_seller_offer', {
        target_account_id: listingFavoritesAccountId,
        target_buyer_id: buyerId,
        offer_amount: amount
      });
      if (error) throw error;
      setListingOfferedBuyerIds(prev => new Set([...prev, buyerId]));
      alert(t("alert_special_offer_sent"));
    } catch (err) {
      if (err.message?.includes('ALREADY_OFFERED')) {
        alert(t("alert_already_offered"));
        setListingOfferedBuyerIds(prev => new Set([...prev, buyerId]));
      } else {
        alert(t("alert_error_occurred") + " " + err.message);
      }
    } finally {
      setSendingOfferToBuyerId(null);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportingPurchase || !reportDescription.trim()) return;
    setReportSubmitting(true);
    try {
      let evidenceUrl = null;
      if (reportEvidenceFile) {
        setReportEvidenceUploading(true);
        const fileExt = reportEvidenceFile.name.split('.').pop();
        const filePath = `${session.user.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('report_evidence').upload(filePath, reportEvidenceFile);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('report_evidence').getPublicUrl(filePath);
        evidenceUrl = urlData?.publicUrl || null;
        setReportEvidenceUploading(false);
      }

      const { error } = await supabase.rpc('submit_purchase_report', {
        purchase_id: reportingPurchase.id,
        description: reportDescription.trim(),
        evidence_url: evidenceUrl
      });
      if (error) throw error;
      alert(t("alert_report_sent"));
      setReportingPurchase(null);
      setReportDescription('');
      setReportEvidenceFile(null);
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setReportSubmitting(false);
      setReportEvidenceUploading(false);
    }
  };

  const handleResolveReport = async (reportId) => {
    const { error } = await supabase.rpc('resolve_purchase_report', { report_id: reportId });
    if (error) {
      alert(t("alert_error_occurred") + " " + error.message);
      return;
    }
    await fetchAllUsersAndOrdersForAdmin();
  };

  const handleLookupTransferRecipient = async (e) => {
    e.preventDefault();
    setTransferMessage({ text: '', type: '' });
    setTransferRecipient(null);

    const username = transferUsername.trim();
    if (!username) return;

    const amount = Number(transferAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setTransferMessage({ text: t('err_pick_valid_amount'), type: 'error' });
      return;
    }
    if (amount > availableBalance) {
      setTransferMessage({ text: t('err_amount_exceeds_balance') + ' (' + availableBalance.toLocaleString() + ' IQD).', type: 'error' });
      return;
    }
    if (username.toLowerCase() === (session.user.user_metadata?.username || '').toLowerCase()) {
      setTransferMessage({ text: t('err_cant_send_to_self'), type: 'error' });
      return;
    }

    setTransferLookupLoading(true);
    try {
      const { data, error } = await supabase.rpc('find_user_by_username', { target_username: username });
      if (error) throw error;
      const match = data?.[0];
      if (!match) {
        setTransferMessage({ text: t('err_username_not_found'), type: 'error' });
        return;
      }
      setTransferRecipient(match);
    } catch (err) {
      setTransferMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setTransferLookupLoading(false);
    }
  };

  const handleConfirmTransfer = async () => {
    if (!transferRecipient) return;
    const amount = Number(transferAmount);
    setTransferSubmitting(true);
    try {
      const { error } = await supabase.rpc('transfer_balance', {
        recipient_username: transferRecipient.username,
        amount
      });
      if (error) throw error;

      await fetchUserDataAndMarketplace(session.user.id);
      setTransferMessage({ text: `✅ ${amount.toLocaleString()} IQD ${t('transfer_success_suffix')} ${transferRecipient.username}.`, type: 'success' });
      setTransferUsername('');
      setTransferAmount('');
      setTransferRecipient(null);
    } catch (err) {
      setTransferMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setTransferSubmitting(false);
    }
  };

  const fetchAllUsersAndOrdersForAdmin = async () => {
    if (session?.user?.email !== ADMIN_EMAIL) return;
    const { data: users } = await supabase.from('profiles').select('*');
    setAllUsers(users || []);
    
    const { data: systemPurchases } = await supabase
      .from('purchased_items')
      .select('*')
      .order('purchased_at', { ascending: false });
    setAdminPurchasesHistory(systemPurchases || []);

    const { data: withdrawRequests } = await supabase
      .from('withdraw_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setAdminWithdrawRequests(withdrawRequests || []);

    const { data: depositRequests } = await supabase
      .from('deposit_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setAdminDepositRequests(depositRequests || []);

    const { data: reports } = await supabase
      .from('purchase_reports')
      .select('*')
      .order('created_at', { ascending: false });
    setAdminPurchaseReports(reports || []);
  };

  const isHoldMatured = (purchasedAt) => {
    if (!purchasedAt) return false;
    const purchaseTime = new Date(purchasedAt).getTime();
    const thresholdMs = (23 * 60 + 55) * 60 * 1000;
    return (Date.now() - purchaseTime) >= thresholdMs;
  };

  const handleAdminCancelPurchase = async (purchaseId) => {
    if (!confirm(t("confirm_reverse_purchase"))) return;
    try {
      const { error } = await supabase.rpc('admin_reverse_purchase', { purchase_row_id: purchaseId });
      if (error) throw error;
      alert(t("alert_purchase_reversed"));
      await fetchAllUsersAndOrdersForAdmin();
    } catch (err) {
      alert(t("alert_system_error") + " " + err.message);
    }
  };

  const handleMarkWithdrawPaid = async (request) => {
    if (!confirm(`${t("confirm_sent_payment_to")} ${request.user_username || request.user_email}؟`)) return;
    try {
      let proofImageUrl = null;
      const proofFile = adminWithdrawProofFiles[request.id];
      if (proofFile) {
        const fileExt = proofFile.name.split('.').pop();
        const filePath = `${session.user.id}/withdraw-proof-${request.id}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, proofFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        proofImageUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      }

      const { error: rpcError } = await supabase.rpc('mark_withdraw_paid', {
        request_id: request.id,
        proof_image_url: proofImageUrl
      });
      if (rpcError) throw rpcError;

      setAdminWithdrawProofFiles((prev) => { const next = { ...prev }; delete next[request.id]; return next; });
      await fetchAllUsersAndOrdersForAdmin();
    } catch (err) {
      alert(t("alert_system_error") + " " + err.message);
    }
  };

  const handleApproveDeposit = async (request) => {
    if (!confirm(`${t("confirm_add_amount_to")} ${Number(request.amount).toLocaleString()} IQD ${t("confirm_send_to")} ${request.user_username || request.user_email}؟`)) return;
    try {
      const { error } = await supabase.rpc('approve_deposit_request', { request_id: request.id });
      if (error) throw error;
      await fetchAllUsersAndOrdersForAdmin();
    } catch (err) {
      alert(t("alert_system_error") + " " + err.message);
    }
  };

  const openRejectModal = (type, request) => {
    setRejectModalTarget({ type, request });
    setRejectReason('');
  };

  const handleRejectRequest = async (e) => {
    e.preventDefault();
    if (!rejectModalTarget || !rejectReason.trim()) return;
    setRejectSubmitting(true);
    try {
      const rpcName = rejectModalTarget.type === 'deposit' ? 'reject_deposit_request' : 'reject_withdraw_request';
      const { error } = await supabase.rpc(rpcName, {
        request_id: rejectModalTarget.request.id,
        admin_note: rejectReason.trim(),
      });
      if (error) throw error;
      setRejectModalTarget(null);
      setRejectReason('');
      await fetchAllUsersAndOrdersForAdmin();
    } catch (err) {
      alert(t("alert_system_error") + " " + err.message);
    } finally {
      setRejectSubmitting(false);
    }
  };

  const handleAdminTopUp = async (e) => {
    e.preventDefault();
    const { error = null } = await supabase.rpc('increment_user_balance', {
      target_user_id: adminTargetUserId,
      amount_to_add: Number(adminTopUpAmount)
    });
    if (!error) {
      setAdminTopUpAmount('');
      fetchAllUsersAndOrdersForAdmin();
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setAvatarUploading(true);
    try {
      const fileExt = avatarFile.name.split('.').pop();
      const filePath = `${session.user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile, { upsert: true });
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const freshUrl = `${data.publicUrl}?t=${Date.now()}`;

      const { data: updatedRows, error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: freshUrl })
        .eq('id', session.user.id)
        .select('avatar_url');
      if (updateError) throw updateError;

      if (!updatedRows || updatedRows.length === 0) {
        throw new Error(t("err_update_not_saved_rls"));
      }

      setAvatarUrl(freshUrl);
      setAvatarFile(null);
      alert(t("alert_avatar_updated"));
    } catch (err) {
      alert(t("alert_error_occurred") + " " + err.message);
    } finally {
      setAvatarUploading(false);
    }
  };

  const isValidUsername = (value) => {
    if (!/^[a-zA-Z0-9_ -]{4,20}$/.test(value)) return false;
    if (value.trim() !== value || /\s{2,}/.test(value)) return false;
    return true;
  };

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    if (!isValidUsername(newUsername)) {
      alert(t("err_username_invalid"));
      return;
    }

    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .ilike('username', newUsername)
      .neq('id', session.user.id)
      .maybeSingle();

    if (existing) {
      alert(t("err_username_taken"));
      return;
    }

    if (hasChangedUsername) {
      if (availableBalance < USERNAME_CHANGE_COST) {
        alert(t("err_insufficient_balance_username"));
        return;
      }
      const { error: balanceError } = await supabase
        .from('profiles')
        .update({ available_balance: availableBalance - USERNAME_CHANGE_COST })
        .eq('id', session.user.id);
        
      if (balanceError) {
        alert(t("err_balance_deduction_issue"));
        return;
      }
    }

    const { error: profileUsernameError } = await supabase
      .from('profiles')
      .update({ username: newUsername })
      .eq('id', session.user.id);

    if (profileUsernameError) {
      if (profileUsernameError.code === '23505') {
        alert(t("err_username_just_taken"));
      } else {
        alert(t("alert_error_occurred") + " " + profileUsernameError.message);
      }
      return;
    }

    const { error } = await supabase.auth.updateUser({ data: { username: newUsername, username_changed: true } });
    if (!error) {
      setHasChangedUsername(true);
      alert(t("alert_username_changed"));
      await fetchUserDataAndMarketplace(session.user.id);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      alert(t("err_enter_current_password"));
      return;
    }
    if (newPassword.length < 8) {
      alert(t("err_password_min_8"));
      return;
    }
    const actualUsername = session.user.user_metadata?.username || '';
    if (actualUsername && newPassword.toLowerCase() === actualUsername.toLowerCase()) {
      alert(t("err_password_same_as_username"));
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(t("err_passwords_dont_match"));
      return;
    }

    const { error: authError } = await supabase.auth.updateUser({ password: newPassword });
    if (authError) {
      alert(t("alert_error_changing_password") + " " + authError.message);
    } else {
      setNewPassword(''); setConfirmPassword(''); setCurrentPassword('');
      alert(t("alert_password_changed"));
    }
  };

  const isValidFiveThousand = (value) => {
    const num = Number(value);
    return Number.isFinite(num) && num >= 5000 && num % 5000 === 0;
  };
  const calculateCardCredit = (value) => Math.round(Number(value) * 0.8);

const handleFastPaySubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let receiptUrl = null;
      if (receiptFile) {
        const fileExt = receiptFile.name.split('.').pop();
        const filePath = `${session.user.id}/fastpay-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('deposit_receipts').upload(filePath, receiptFile);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('deposit_receipts').getPublicUrl(filePath);
        receiptUrl = data.publicUrl;
      }

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'fastpay',
        amount: Number(fastPayAmount),
        receipt_url: receiptUrl,
      }]);
      if (dbError) throw dbError;

      const message = `<b>💰 New FastPay Deposit Request!</b>\n\n` +
                      `👤 <b>User:</b> ${escapeHtml(session.user.email)}\n` +
                      `🆔 <b>User ID:</b> <code>${session.user.id}</code>\n` +
                      `💵 <b>Amount:</b> ${Number(fastPayAmount).toLocaleString()} IQD` +
                      (receiptUrl ? `\n📎 <a href="${receiptUrl}">بینینی وێنەی پسوولە</a>` : '');
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({ 
        text: sent ? t('deposit_sent_to_admins') : t('deposit_saved_telegram_delayed'), 
        type: 'success' 
      });
      setFastPayAmount(''); setReceiptFile(null);
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFibSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let receiptUrl = null;
      if (fibReceiptFile) {
        const fileExt = fibReceiptFile.name.split('.').pop();
        const filePath = `${session.user.id}/fib-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('deposit_receipts').upload(filePath, fibReceiptFile);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('deposit_receipts').getPublicUrl(filePath);
        receiptUrl = data.publicUrl;
      }

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'fib',
        amount: Number(fibAmount),
        extra_info: fibReferenceCode || null,
        receipt_url: receiptUrl,
      }]);
      if (dbError) throw dbError;

      const message = `<b>🏦 New FIB (First Iraqi Bank) Deposit Request!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n💵 <b>Amount:</b> ${Number(fibAmount).toLocaleString()} IQD\n🔖 <b>Reference/Note:</b> ${escapeHtml(fibReferenceCode) || '—'}` +
                      (receiptUrl ? `\n📎 <a href="${receiptUrl}">بینینی وێنەی پسوولە</a>` : '') +
                      `\n\n⚠️ <i>Note: FIB screenshots may appear blank due to their app's screen-capture protection — this is expected.</i>`;
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({ 
        text: sent ? t('deposit_sent_to_admins') : t('deposit_saved_telegram_delayed'), 
        type: 'success' 
      });
      setFibAmount(''); setFibReferenceCode(''); setFibReceiptFile(null);
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAsiacellSubmit = async (e) => {
    e.preventDefault();
    if (!isValidFiveThousand(asiacellValue)) {
      setPaymentMessage({ text: t('err_card_must_be_5000_multiple'), type: 'error' });
      return;
    }
    setIsSubmitting(true);
    try {
      const creditAmount = calculateCardCredit(asiacellValue);

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'asiacell',
        amount: creditAmount,
        extra_info: `Pin: ${asiacellCode} | Card Value: ${Number(asiacellValue).toLocaleString()} IQD`,
      }]);
      if (dbError) throw dbError;

      const message = `<b>💳 New Asiacell Pin Deposit!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n🔑 <b>Pin:</b> <code>${escapeHtml(asiacellCode)}</code>\n💰 <b>Card Value:</b> ${Number(asiacellValue).toLocaleString()} IQD\n✅ <b>Amount to Credit:</b> ${creditAmount.toLocaleString()} IQD`;
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({ 
        text: sent ? t('asiacell_code_sent_for_check') : t('deposit_saved_telegram_delayed'), 
        type: 'success' 
      });
      setAsiacellCode(''); setAsiacellValue('');
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKorekSubmit = async (e) => {
    e.preventDefault();
    if (!isValidFiveThousand(korekValue)) {
      setPaymentMessage({ text: t('err_card_must_be_5000_multiple'), type: 'error' });
      return;
    }
    setIsSubmitting(true);
    try {
      const creditAmount = calculateCardCredit(korekValue);

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'korek',
        amount: creditAmount,
        extra_info: `Pin: ${korekCode} | Card Value: ${Number(korekValue).toLocaleString()} IQD`,
      }]);
      if (dbError) throw dbError;

      const message = `<b>💳 New Korek Pin Deposit!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n🔑 <b>Pin:</b> <code>${escapeHtml(korekCode)}</code>\n💰 <b>Card Value:</b> ${Number(korekValue).toLocaleString()} IQD\n✅ <b>Amount to Credit:</b> ${creditAmount.toLocaleString()} IQD`;
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({ 
        text: sent ? t('korek_code_sent_for_check') : t('deposit_saved_telegram_delayed'), 
        type: 'success' 
      });
      setKorekCode(''); setKorekValue('');
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAsiacellNumberSubmit = async (e) => {
    e.preventDefault();
    if (!isValidFiveThousand(asiacellNumberAmount)) {
      setPaymentMessage({ text: t('err_card_must_be_5000_multiple'), type: 'error' });
      return;
    }
    setIsSubmitting(true);
    try {
      let receiptUrl = null;
      if (asiacellNumberReceipt) {
        const fileExt = asiacellNumberReceipt.name.split('.').pop();
        const filePath = `${session.user.id}/asiacell-number-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('deposit_receipts').upload(filePath, asiacellNumberReceipt);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('deposit_receipts').getPublicUrl(filePath);
        receiptUrl = data.publicUrl;
      }

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'asiacell_number',
        amount: calculateCardCredit(asiacellNumberAmount),
        extra_info: `Sent Amount: ${Number(asiacellNumberAmount).toLocaleString()} IQD`,
        receipt_url: receiptUrl,
      }]);
      if (dbError) throw dbError;

      const message = `<b>📱 New Asiacell Number Transfer!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n💵 <b>Amount Sent:</b> ${Number(asiacellNumberAmount).toLocaleString()} IQD\n✅ <b>Amount to Credit:</b> ${calculateCardCredit(asiacellNumberAmount).toLocaleString()} IQD` +
                      (receiptUrl ? `\n📎 <a href="${receiptUrl}">بینینی وێنەی مامەڵە</a>` : '');
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({
        text: sent ? t('deposit_sent_to_admins') : t('deposit_saved_telegram_delayed'),
        type: 'success'
      });
      setAsiacellNumberAmount(''); setAsiacellNumberReceipt(null);
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKorekNumberSubmit = async (e) => {
    e.preventDefault();
    if (!isValidFiveThousand(korekNumberAmount)) {
      setPaymentMessage({ text: t('err_card_must_be_5000_multiple'), type: 'error' });
      return;
    }
    setIsSubmitting(true);
    try {
      let receiptUrl = null;
      if (korekNumberReceipt) {
        const fileExt = korekNumberReceipt.name.split('.').pop();
        const filePath = `${session.user.id}/korek-number-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('deposit_receipts').upload(filePath, korekNumberReceipt);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('deposit_receipts').getPublicUrl(filePath);
        receiptUrl = data.publicUrl;
      }

      const { error: dbError } = await supabase.from('deposit_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: 'korek_number',
        amount: calculateCardCredit(korekNumberAmount),
        extra_info: `Sent Amount: ${Number(korekNumberAmount).toLocaleString()} IQD`,
        receipt_url: receiptUrl,
      }]);
      if (dbError) throw dbError;

      const message = `<b>📱 New Korek Number Transfer!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n💵 <b>Amount Sent:</b> ${Number(korekNumberAmount).toLocaleString()} IQD\n✅ <b>Amount to Credit:</b> ${calculateCardCredit(korekNumberAmount).toLocaleString()} IQD` +
                      (receiptUrl ? `\n📎 <a href="${receiptUrl}">بینینی وێنەی مامەڵە</a>` : '');
      const sent = await sendTelegramNotification(message, null);

      setPaymentMessage({
        text: sent ? t('deposit_sent_to_admins') : t('deposit_saved_telegram_delayed'),
        type: 'success'
      });
      setKorekNumberAmount(''); setKorekNumberReceipt(null);
    } catch (err) {
      setPaymentMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Written by Mohammed Farhad
  // Written by Mohammed Farhad

  const WITHDRAW_METHOD_LABELS = {
    fastpay: `📱 ${t('pm_fastpay')}`,
    fib: `🏦 ${t('pm_fib')}`,
    asiacell: `📶 ${t('pm_asiacell_withdraw')}`,
    korek: `📶 ${t('pm_korek_withdraw')}`,
  };

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    setWithdrawMessage({ text: '', type: '' });

    if (!withdrawMethod) {
      setWithdrawMessage({ text: t('err_pick_withdraw_method'), type: 'error' });
      return;
    }

    const amount = Number(withdrawAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setWithdrawMessage({ text: t('err_enter_valid_amount'), type: 'error' });
      return;
    }
    if (amount > availableBalance) {
      setWithdrawMessage({ text: t('err_amount_exceeds_balance') + '. ' + t('available_balance_prefix') + ' ' + availableBalance.toLocaleString() + ' IQD', type: 'error' });
      return;
    }
    if (!withdrawPhoneNumber.trim()) {
      setWithdrawMessage({ text: t('err_enter_phone_number'), type: 'error' });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: updatedRows, error: balanceError } = await supabase
        .from('profiles')
        .update({ available_balance: availableBalance - amount })
        .eq('id', session.user.id)
        .select('available_balance');

      if (balanceError) throw balanceError;
      if (!updatedRows || updatedRows.length === 0) {
        throw new Error(t("err_balance_not_updated_retry"));
      }

      const message = `<b>🏧 New Withdraw Request!</b>\n\n👤 <b>User:</b> ${escapeHtml(session.user.email)}\n🆔 <b>User ID:</b> <code>${session.user.id}</code>\n💳 <b>Method:</b> ${WITHDRAW_METHOD_LABELS[withdrawMethod]}\n💵 <b>Amount:</b> ${amount.toLocaleString()} IQD\n📞 <b>Phone Number:</b> <code>${escapeHtml(withdrawPhoneNumber.trim())}</code>`;
      await sendTelegramNotification(message, null);

      await supabase.from('withdraw_requests').insert([{
        user_id: session.user.id,
        user_email: session.user.email,
        user_username: session.user.user_metadata?.username || session.user.email.split('@')[0],
        method: withdrawMethod,
        amount,
        phone_number: withdrawPhoneNumber.trim(),
        status: 'pending'
      }]);

      setAvailableBalance(availableBalance - amount);
      setWithdrawMessage({ text: t('success_withdraw_request_sent'), type: 'success' });
      setWithdrawAmount('');
      setWithdrawPhoneNumber('');
      setWithdrawMethod(null);
    } catch (err) {
      setWithdrawMessage({ text: t('alert_error_occurred') + ' ' + err.message, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#07070c] flex flex-col items-center justify-center gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-2 border-purple-900/40"></div>
        <div className="absolute inset-0 rounded-full border-2 border-t-purple-400 border-r-transparent border-b-transparent border-l-transparent animate-spin shadow-[0_0_20px_rgba(147,51,234,0.5)]"></div>
      </div>
      <div className="text-purple-300 font-bold text-sm tracking-wide">{tGlobal('loading_ellipsis')}</div>
    </div>
  );

  if (!session) return <AuthComponent />;

  return (
    <div dir="rtl" className="min-h-screen bg-[#07070c] text-white font-sans selection:bg-purple-600/40 relative">
      {/* ============================================================
          🎮 DESIGN SYSTEM — "Storm Circle" gaming identity
          Palette: void black (#07070c) · violet #9333ea → #c084fc glow
          · cyan #22d3ee for live/energy accents · gold for admin/legendary
          (matches Fortnite's own rarity gold) · emerald for money.
          Rajdhani (condensed/technical) is used ONLY for numbers, prices,
          and Latin labels — a real gaming HUD font — while Kurdish text
          stays on the system font, since display gaming fonts don't
          support Kurdish glyphs at all.
          ============================================================ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&display=swap');

        .font-hud, .font-hud * { font-family: 'Rajdhani', sans-serif !important; letter-spacing: 0.02em; }

        @keyframes stormPulse {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(1.05); }
        }
        @keyframes stormRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 12px 0 rgba(147, 51, 234, 0.25); }
          50% { box-shadow: 0 0 24px 4px rgba(147, 51, 234, 0.4); }
        }
        @keyframes liveDot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        .storm-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .storm-ring {
          position: absolute;
          top: 50%; left: 50%;
          width: 140vmax; height: 140vmax;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: radial-gradient(circle at center, transparent 0%, transparent 40%, rgba(147, 51, 234, 0.06) 55%, transparent 70%);
          animation: stormRotate 90s linear infinite;
        }
        .storm-glow-1 {
          position: absolute;
          top: -10%; right: -10%;
          width: 50vmax; height: 50vmax;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(147, 51, 234, 0.15) 0%, transparent 70%);
          filter: blur(60px);
          animation: stormPulse 8s ease-in-out infinite;
        }
        .storm-glow-2 {
          position: absolute;
          bottom: -15%; left: -10%;
          width: 45vmax; height: 45vmax;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(34, 211, 238, 0.10) 0%, transparent 70%);
          filter: blur(70px);
          animation: stormPulse 11s ease-in-out infinite reverse;
        }

        /* Rarity-border card: thin gradient border, brighter glow on hover —
           evokes the glow around items in a Fortnite locker by rarity tier */
        .rarity-card {
          position: relative;
          background: linear-gradient(#0d0d14, #0d0d14) padding-box,
                      linear-gradient(135deg, rgba(147,51,234,0.5), rgba(39,39,42,0.4) 40%, rgba(34,211,238,0.25)) border-box;
          border: 1px solid transparent;
          transition: all 0.25s ease;
        }
        .rarity-card:hover {
          background: linear-gradient(#0d0d14, #0d0d14) padding-box,
                      linear-gradient(135deg, rgba(192,132,252,0.9), rgba(147,51,234,0.6) 40%, rgba(34,211,238,0.6)) border-box;
          box-shadow: 0 0 30px -8px rgba(147, 51, 234, 0.5);
          transform: translateY(-2px);
        }

        .glow-btn {
          position: relative;
          background: linear-gradient(135deg, #9333ea, #7c3aed);
          box-shadow: 0 0 0 1px rgba(192,132,252,0.3) inset, 0 4px 20px -4px rgba(147, 51, 234, 0.6);
          transition: all 0.2s ease;
        }
        .glow-btn:hover {
          background: linear-gradient(135deg, #a855f7, #9333ea);
          box-shadow: 0 0 0 1px rgba(192,132,252,0.5) inset, 0 6px 28px -4px rgba(147, 51, 234, 0.85);
          transform: translateY(-1px);
        }

        .live-dot {
          animation: liveDot 1.6s ease-in-out infinite;
        }

        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background-color: #52525b;
          border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: #71717a;
        }
        * {
          scrollbar-width: thin;
          scrollbar-color: #52525b transparent;
        }
      `}</style>

      {/* Ambient storm-circle atmosphere — fixed behind everything, very
          low opacity, purely decorative motion */}
      <div className="storm-bg">
        <div className="storm-ring"></div>
        <div className="storm-glow-1"></div>
        <div className="storm-glow-2"></div>
      </div>

      {/* Navbar Header Section */}
      <header dir={language === 'en' ? 'ltr' : 'rtl'} className="bg-[#0a0a12]/80 backdrop-blur-xl border-b border-purple-900/30 sticky top-0 z-50 px-3 sm:px-6 py-3 sm:py-4 shadow-[0_4px_30px_-10px_rgba(147,51,234,0.3)]">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="text-xl sm:text-2xl drop-shadow-[0_0_8px_rgba(192,132,252,0.6)] flex-shrink-0">{isAdminMode ? "🛠️" : "🛒"}</span>
            <h1 className="text-base sm:text-xl font-black bg-gradient-to-r from-purple-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(147,51,234,0.35)] truncate">
              <span className="sm:hidden">{isAdminMode ? '🛠️ Admin' : 'FN & R6 Market'}</span>
              <span className="hidden sm:inline">{isAdminMode ? t('admin_panel_title') : t('site_title')}</span>
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-4 bg-black/40 border border-purple-900/40 px-2 sm:px-4 py-1.5 rounded-xl backdrop-blur-sm flex-shrink-0">
            {/* 🌐 Language toggle — Kurdish is the default/original, English optional. Tucked into the mobile menu on small screens. */}
            <button
              onClick={handleToggleLanguage}
              className="hidden sm:flex text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold px-3 py-1.5 rounded-lg items-center gap-1.5"
              title={language === 'ku' ? 'Switch to English' : t('switch_to_kurdish_title')}
            >
              🌐 {t('language_switch_to')}
            </button>
            <div className="hidden sm:block w-px h-6 bg-zinc-800"></div>

            {/* 🔔 Notification bell — always visible, mobile or desktop */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)} 
                className="relative text-sm bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold w-8 h-8 rounded-lg flex items-center justify-center"
              >
                🔔
                {notifications.some(n => !n.is_read) && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {notifications.filter(n => !n.is_read).length > 9 ? '9+' : notifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 left-auto sm:left-0 sm:right-auto mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl z-50 max-h-[28rem] overflow-hidden flex flex-col">
                  <div className="grid grid-cols-3 border-b border-zinc-800 sticky top-0 bg-zinc-900 z-10">
                    {[
                      { key: 'chats', label: `💬 ${t('notif_tab_chats')}` },
                      { key: 'sales', label: `📦 ${t('notif_tab_sales')}` },
                      { key: 'money', label: `💰 ${t('notif_tab_money')}` },
                    ].map(tab => {
                      const tabUnreadCount = notifications.filter(n => !n.is_read && notifGroupOf(n) === tab.key).length;
                      return (
                        <button
                          key={tab.key}
                          onClick={() => setNotifTab(tab.key)}
                          className={`relative py-2.5 text-[11px] font-bold border-b-2 transition-all ${notifTab === tab.key ? 'border-purple-500 text-purple-400 bg-zinc-800/40' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                        >
                          {tab.label}
                          {tabUnreadCount > 0 && (
                            <span className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-red-600"></span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={handleMarkAllNotificationsRead}
                    disabled={!notifications.some(n => !n.is_read && notifGroupOf(n) === notifTab)}
                    className="w-full bg-zinc-900 border-b border-zinc-800 text-[11px] font-bold text-purple-400 hover:bg-zinc-800/60 disabled:text-zinc-600 disabled:cursor-not-allowed disabled:hover:bg-zinc-900 p-2.5 text-center"
                  >
                    ✅ {t('mark_all_as_read')}
                  </button>
                  <div className="overflow-y-auto">
                  {visibleNotificationsForTab.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center p-6">{t('no_notifications')}</p>
                  ) : (
                    visibleNotificationsForTab.map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`p-3 border-b border-zinc-800/60 text-xs text-right cursor-pointer hover:bg-zinc-800/40 flex items-start gap-2 ${!n.is_read ? 'bg-purple-950/10' : ''}`}
                      >
                        {!n.is_read && <span className="w-2 h-2 mt-1 rounded-full bg-red-600 flex-shrink-0"></span>}
                        <div className="flex-1 min-w-0">
                          <p className="text-zinc-200">{n.message}</p>
                          {n.image_url && (
                            <img
                              src={n.image_url}
                              alt={t('confirmation_image_alt')}
                              onClick={(e) => e.stopPropagation()}
                              className="mt-2 rounded-lg border border-zinc-800 max-h-40 object-contain w-full bg-black"
                            />
                          )}
                          <p className="text-[10px] text-zinc-500 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                    ))
                  )}
                  </div>
                </div>
              )}
            </div>
            <div className="hidden sm:block w-px h-6 bg-zinc-800"></div>

            {/* 👤 Profile chip — full on desktop, hidden on mobile (shown inside the mobile menu instead) */}
            <div className="hidden sm:flex items-center gap-2">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-7 h-7 rounded-full object-cover border border-zinc-700" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs">👤</div>
              )}
              <span className="text-xs font-bold text-zinc-300">
                <UsernameBadge username={session.user.user_metadata?.username || session.user.email.split('@')[0]} email={session.user.email} />
              </span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-zinc-800"></div>

            {isUserAdmin && (
              <>
                <button 
                  onClick={() => { setIsAdminMode(!isAdminMode); if(!isAdminMode) fetchAllUsersAndOrdersForAdmin(); }} 
                  className="hidden sm:block text-xs bg-purple-950/40 hover:bg-purple-900/40 border border-purple-900 text-purple-400 font-bold px-3 py-1.5 rounded-lg"
                >
                  {isAdminMode ? t('admin_toggle_on') : t('admin_toggle_off')}
                </button>
                <div className="hidden sm:block w-px h-6 bg-zinc-800"></div>
              </>
            )}
            <button onClick={() => supabase.auth.signOut()} className="hidden sm:block text-xs bg-red-950/40 hover:bg-red-900/40 border border-red-900/50 text-red-400 font-bold px-3 py-1.5 rounded-lg">{t('logout')}</button>

            {/* ☰ Mobile menu toggle — reveals language / profile / admin / logout below the bar */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="sm:hidden w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center text-sm"
              aria-label="Menu"
            >
              {showMobileMenu ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile-only collapsible panel: profile, language, admin toggle, logout */}
        {showMobileMenu && (
          <div className="sm:hidden mt-3 bg-black/50 border border-purple-900/40 rounded-xl p-3 space-y-2 backdrop-blur-sm">
            <div className="flex items-center gap-2 pb-2 border-b border-zinc-800/80">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-8 h-8 rounded-full object-cover border border-zinc-700" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs">👤</div>
              )}
              <span className="text-xs font-bold text-zinc-300">
                <UsernameBadge username={session.user.user_metadata?.username || session.user.email.split('@')[0]} email={session.user.email} />
              </span>
            </div>
            <button
              onClick={handleToggleLanguage}
              className="w-full text-xs bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold px-3 py-2.5 rounded-lg flex items-center gap-1.5"
            >
              🌐 {t('language_switch_to')}
            </button>
            {isUserAdmin && (
              <button
                onClick={() => { setIsAdminMode(!isAdminMode); if(!isAdminMode) fetchAllUsersAndOrdersForAdmin(); setShowMobileMenu(false); }}
                className="w-full text-xs bg-purple-950/40 hover:bg-purple-900/40 border border-purple-900 text-purple-400 font-bold px-3 py-2.5 rounded-lg"
              >
                {isAdminMode ? t('admin_toggle_on') : t('admin_toggle_off')}
              </button>
            )}
            <button
              onClick={() => supabase.auth.signOut()}
              className="w-full text-xs bg-red-950/40 hover:bg-red-900/40 border border-red-900/50 text-red-400 font-bold px-3 py-2.5 rounded-lg"
            >
              {t('logout')}
            </button>
          </div>
        )}
      </header>

      {/* Primary Dashboard layout frame */}
      <main className="max-w-7xl mx-auto p-3 sm:p-6">
        {isAdminMode && isUserAdmin ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-8">
            <div>
              <h2 className="text-xl font-black text-purple-400 mb-4">زیادکردنی باڵانسی بەکارهێنەران</h2>
              <form onSubmit={handleAdminTopUp} className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                <input type="text" dir="ltr" required value={adminTargetUserId} onChange={(e) => setAdminTargetUserId(e.target.value)} placeholder="UUID ی بەکارهێنەر" className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs font-mono text-left text-purple-400" />
                <input type="number" required value={adminTopUpAmount} onChange={(e) => setAdminTopUpAmount(e.target.value)} placeholder="بڕی پارە" className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs" />
                <button type="submit" className="bg-purple-600 hover:bg-purple-500 font-bold rounded-xl text-xs">تەئکیدکردن ⚡</button>
              </form>
            </div>

            <div className="border border-zinc-800 rounded-2xl overflow-hidden">
              <table className="w-full text-right text-sm">
                <thead className="bg-zinc-950 text-zinc-400 text-xs font-bold border-b border-zinc-800">
                  <tr><th className="p-3">ئیمەیڵ</th><th className="p-3">ئایدی پڕۆفایل</th><th className="p-3">باڵانسی بەردەست</th></tr>
                </thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id} onClick={() => setAdminTargetUserId(u.id)} className="border-b border-zinc-800/60 cursor-pointer hover:bg-zinc-950">
                      <td className="p-3">{u.email}</td>
                      <td className="p-3 font-mono text-xs text-left">{u.id}</td>
                      <td className="p-3 text-emerald-400">{u.available_balance} IQD</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-md font-bold text-amber-500 mb-3">🏧 داواکارییەکانی دەرهێنانی پارە</h3>
              <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-4 space-y-3">
                {adminWithdrawRequests.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">هیچ داواکارییەکی دەرهێنان نییە.</p>
                ) : (
                  adminWithdrawRequests.map(req => (
                    <div key={req.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800/80 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                      <div className="text-xs space-y-1">
                        <p className="flex items-center gap-2">
                          <span className="text-zinc-400">بەکارهێنەر:</span>
                          <UsernameBadge username={req.user_username || 'بەکارهێنەر'} email={req.user_email} />
                          <button
                            onClick={() => openOrCreateDirectAdminChat(req.user_id, `پەیام بۆ ${req.user_username || 'بەکارهێنەر'}`)}
                            className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                          >💬 پەیام</button>
                        </p>
                        <p><span className="text-zinc-400">ئیمەیل:</span> <span className="text-zinc-300">{req.user_email}</span></p>
                        <p><span className="text-zinc-400">ئایدی بەکارهێنەر:</span> <code className="text-zinc-300" dir="ltr">{req.user_id}</code></p>
                        <p><span className="text-zinc-400">شێواز:</span> {WITHDRAW_METHOD_LABELS[req.method] || req.method}</p>
                        <p><span className="text-emerald-400">بڕ:</span> {Number(req.amount).toLocaleString()} IQD</p>
                        <p><span className="text-zinc-400">ژمارە:</span> <code className="text-zinc-300" dir="ltr">{req.phone_number}</code></p>
                        <p><span className="text-zinc-400">داواکراوە لە:</span> {req.created_at ? new Date(req.created_at).toLocaleString() : '—'}</p>
                        <p>
                          <span className="text-zinc-400">دۆخ:</span>{' '}
                          {req.status === 'paid' ? (
                            <span className="text-emerald-400 font-bold">پارە درا ✅</span>
                          ) : req.status === 'rejected' ? (
                            <span className="text-red-400 font-bold">ڕەتکرایەوە ❌</span>
                          ) : (
                            <span className="text-amber-500 font-bold">چاوەڕوانی نردنی پارە</span>
                          )}
                        </p>
                        {req.status === 'rejected' && req.admin_note && (
                          <p className="bg-red-950/20 border border-red-900/40 text-red-300 p-2 rounded-lg mt-1"><span className="text-zinc-400">هۆکار:</span> {req.admin_note}</p>
                        )}
                      </div>
                      {req.status !== 'paid' && req.status !== 'rejected' && (
                        <div className="flex flex-col items-end gap-2 self-start sm:self-center">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setAdminWithdrawProofFiles((prev) => ({ ...prev, [req.id]: e.target.files[0] }))}
                            className="text-[10px] text-zinc-500 max-w-[160px]"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleMarkWithdrawPaid(req)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
                            >
                              ✅ نیشانکردن وەک درا
                            </button>
                            <button
                              onClick={() => openRejectModal('withdraw', req)}
                              className="bg-red-700 hover:bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-xl"
                            >
                              ❌ ڕەتکردنەوە
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h3 className="text-md font-bold text-emerald-500 mb-3">💰 داواکارییەکانی زیادکردنی باڵانس</h3>
              <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-4 space-y-3">
                {adminDepositRequests.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">هیچ داواکارییەکی زیادکردنی باڵانس نییە.</p>
                ) : (
                  adminDepositRequests.map(req => (
                    <div key={req.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800/80 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                      <div className="text-xs space-y-1">
                        <p className="flex items-center gap-2">
                          <span className="text-zinc-400">بەکارهێنەر:</span>
                          <UsernameBadge username={req.user_username || 'بەکارهێنەر'} email={req.user_email} />
                          <button
                            onClick={() => openOrCreateDirectAdminChat(req.user_id, `پەیام بۆ ${req.user_username || 'بەکارهێنەر'}`)}
                            className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                          >💬 پەیام</button>
                        </p>
                        <p><span className="text-zinc-400">ئیمەیل:</span> <span className="text-zinc-300">{req.user_email}</span></p>
                        <p><span className="text-zinc-400">ئایدی بەکارهێنەر:</span> <code className="text-zinc-300" dir="ltr">{req.user_id}</code></p>
                        <p><span className="text-zinc-400">شێواز:</span> {WITHDRAW_METHOD_LABELS[req.method] || req.method}</p>
                        <p><span className="text-emerald-400">بڕی زیادکردن:</span> {Number(req.amount).toLocaleString()} IQD</p>
                        {req.extra_info && <p><span className="text-zinc-400">زانیاری:</span> <code className="text-zinc-300" dir="ltr">{req.extra_info}</code></p>}
                        {req.receipt_url && (
                          <a href={req.receipt_url} target="_blank" rel="noopener noreferrer" className="text-sky-400 underline block">📎 بینینی وێنەی پسوولە</a>
                        )}
                        <p><span className="text-zinc-400">داواکراوە لە:</span> {req.created_at ? new Date(req.created_at).toLocaleString() : '—'}</p>
                        <p>
                          <span className="text-zinc-400">دۆخ:</span>{' '}
                          {req.status === 'approved' ? (
                            <span className="text-emerald-400 font-bold">باڵانس زیادکرا ✅</span>
                          ) : req.status === 'rejected' ? (
                            <span className="text-red-400 font-bold">ڕەتکرایەوە ❌</span>
                          ) : (
                            <span className="text-amber-500 font-bold">چاوەڕوانی پشکنین</span>
                          )}
                        </p>
                        {req.status === 'rejected' && req.admin_note && (
                          <p className="bg-red-950/20 border border-red-900/40 text-red-300 p-2 rounded-lg mt-1"><span className="text-zinc-400">هۆکار:</span> {req.admin_note}</p>
                        )}
                      </div>
                      {req.status !== 'approved' && req.status !== 'rejected' && (
                        <div className="flex gap-2 self-start sm:self-center">
                          <button
                            onClick={() => handleApproveDeposit(req)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl"
                          >
                            ✅ پەسەندکردن و زیادکردنی باڵانس
                          </button>
                          <button
                            onClick={() => openRejectModal('deposit', req)}
                            className="bg-red-700 hover:bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-xl"
                          >
                            ❌ ڕەتکردنەوە
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h3 className="text-md font-bold text-red-400 mb-3">🚩 گلەیی و ڕاپۆرتەکان</h3>
              <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-4 space-y-3">
                {adminPurchaseReports.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">هیچ گلەییەک نەنێردراوە.</p>
                ) : (
                  adminPurchaseReports.map(rep => (
                    <div key={rep.id} className={`p-4 rounded-xl border ${rep.status === 'resolved' ? 'bg-zinc-900/50 border-zinc-800/60' : 'bg-red-950/20 border-red-900/60'}`}>
                      <div className="flex flex-wrap justify-between items-start gap-3">
                        <div className="text-xs space-y-1.5">
                          <p><span className="text-purple-400 font-bold">بابەت:</span> {rep.title}</p>
                          <p className="flex items-center gap-2">
                            <span className="text-zinc-400">کڕیار:</span>
                            <UsernameBadge username={rep.buyer_username || 'کڕیار'} email={rep.buyer_email} />
                            <button
                              onClick={() => openOrCreateDirectAdminChat(rep.buyer_id, `${rep.title} — کڕیار: ${rep.buyer_username || 'کڕیار'}`)}
                              className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                            >💬</button>
                          </p>
                          <p><span className="text-zinc-400">ئیمەیلی کڕیار:</span> <span className="text-zinc-300">{rep.buyer_email}</span></p>
                          <p><span className="text-zinc-400">ئایدی کڕیار:</span> <code className="text-zinc-300" dir="ltr">{rep.buyer_id}</code></p>
                          <p className="flex items-center gap-2">
                            <span className="text-zinc-400">فرۆشیار:</span>
                            <UsernameBadge username={rep.seller_username || 'فرۆشیار'} email={rep.seller_email} />
                            <button
                              onClick={() => openOrCreateDirectAdminChat(rep.seller_id, `${rep.title} — فرۆشیار: ${rep.seller_username || 'فرۆشیار'}`)}
                              className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                            >💬</button>
                          </p>
                          <p><span className="text-zinc-400">ئیمەیلی فرۆشیار:</span> <span className="text-zinc-300">{rep.seller_email}</span></p>
                          <p><span className="text-zinc-400">ئایدی فرۆشیار:</span> <code className="text-zinc-300" dir="ltr">{rep.seller_id}</code></p>
                          <button
                            onClick={() => createAdminGroupChat(rep.buyer_id, rep.seller_id, `${rep.title} — کڕیار: ${rep.buyer_username || 'کڕیار'}، فرۆشیار: ${rep.seller_username || 'فرۆشیار'}، بەڕێوەبەر: ${session.user.user_metadata?.username || session.user.email.split('@')[0]}`)}
                            className="text-[10px] bg-amber-600/20 text-amber-400 px-2 py-0.5 rounded hover:bg-amber-600/40"
                          >👥 دروستکردنی گروپی کڕیار و فرۆشیار</button>
                          <p className="text-zinc-300 bg-zinc-900 p-2 rounded-lg mt-2 whitespace-pre-wrap">{rep.description}</p>
                          <p className="text-[10px] text-zinc-500">🕒 {rep.created_at ? new Date(rep.created_at).toLocaleString() : '—'}</p>
                        </div>
                        {rep.status === 'resolved' ? (
                          <span className="text-emerald-400 text-[11px] font-bold whitespace-nowrap">✅ چارەسەرکراوە</span>
                        ) : (
                          <button
                            onClick={() => handleResolveReport(rep.id)}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap"
                          >✅ داخستنی گلەیی</button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h3 className="text-md font-bold text-red-400 mb-3">🛠️ مێژووی گشتی کڕین و فرۆشتنەکانی سیستەم</h3>
              <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-4 space-y-3">
                {adminPurchasesHistory.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">هیچ کڕینێک تۆمار نەکراوە.</p>
                ) : (
                  adminPurchasesHistory.map(historyItem => {
                    const matured = isHoldMatured(historyItem.purchased_at);
                    const released = historyItem.payment_status === 'released';
                    const cancelled = historyItem.payment_status === 'cancelled';
                    return (
                    <div key={historyItem.id} className="bg-zinc-900 p-4 rounded-xl border border-zinc-800/80 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                      <div className="text-xs space-y-1">
                        <p><span className="text-purple-400 font-bold">بابەت:</span> {historyItem.title}</p>
                        <p className="flex items-center gap-2">
                          <span className="text-zinc-400">کڕیار:</span>
                          <UsernameBadge username={historyItem.buyer_username || 'کڕیار'} email={historyItem.buyer_email} />
                          <button
                            onClick={() => openOrCreateDirectAdminChat(historyItem.buyer_id, `${historyItem.title} — کڕیار: ${historyItem.buyer_username || 'کڕیار'}`)}
                            className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                          >💬</button>
                        </p>
                        <p><span className="text-zinc-400">ئیمەیلی کڕیار:</span> <span className="text-zinc-300">{historyItem.buyer_email}</span></p>
                        <p><span className="text-zinc-400">ئایدی کڕیار:</span> <code className="text-zinc-300" dir="ltr">{historyItem.buyer_id}</code></p>
                        <p className="flex items-center gap-2">
                          <span className="text-zinc-400">فرۆشیار:</span>
                          <UsernameBadge username={historyItem.seller_username || 'فرۆشیار'} email={historyItem.seller_email} />
                          <button
                            onClick={() => openOrCreateDirectAdminChat(historyItem.seller_id, `${historyItem.title} — فرۆشیار: ${historyItem.seller_username || 'فرۆشیار'}`)}
                            className="text-[10px] bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded hover:bg-purple-600/40"
                          >💬</button>
                        </p>
                        <p><span className="text-zinc-400">ئیمەیلی فرۆشیار:</span> <span className="text-zinc-300">{historyItem.seller_email}</span></p>
                        <p><span className="text-zinc-400">ئایدی فرۆشیار:</span> <code className="text-zinc-300" dir="ltr">{historyItem.seller_id}</code></p>
                        <button
                          onClick={() => createAdminGroupChat(historyItem.buyer_id, historyItem.seller_id, `${historyItem.title} — کڕیار: ${historyItem.buyer_username || 'کڕیار'}، فرۆشیار: ${historyItem.seller_username || 'فرۆشیار'}، بەڕێوەبەر: ${session.user.user_metadata?.username || session.user.email.split('@')[0]}`)}
                          className="text-[10px] bg-amber-600/20 text-amber-400 px-2 py-0.5 rounded hover:bg-amber-600/40"
                        >👥 دروستکردنی گروپی کڕیار و فرۆشیار</button>
                        <p><span className="text-emerald-400">نرخ:</span> {Number(historyItem.price_paid).toLocaleString()} IQD</p>
                        <p><span className="text-zinc-400">کراوە لە:</span> <span className="text-zinc-300">{historyItem.purchased_at ? new Date(historyItem.purchased_at).toLocaleString() : '—'}</span></p>
                        <p>
                          <span className="text-zinc-400">دۆخ:</span>{' '}
                          {cancelled ? (
                            <span className="text-red-500 font-bold">کەنسڵکرا ❌</span>
                          ) : released ? (
                            <span className="text-emerald-400 font-bold">پارە درا بە فرۆشیار</span>
                          ) : matured ? (
                            <span className="text-amber-500 font-bold">تەواوبوو (لە ماوەی چاوەڕوانیدا بۆ ڕاگرتنی سیستەم)</span>
                          ) : (
                            <span className="text-purple-400 font-bold">هێشتا لە ماوەی ڕاگرتندایە (٢٤ کاتژمێر)</span>
                          )}
                        </p>
                      </div>
                      {!matured && !released && !cancelled && (
                        <button 
                          onClick={() => handleAdminCancelPurchase(historyItem.id)}
                          className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 py-2 rounded-xl self-start sm:self-center"
                        >
                          ❌ هەڵوەشاندنەوەی کڕین و گەڕاندنەوەی پارە
                        </button>
                      )}
                    </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
            {/* Sidebar Balance Information Board Panel */}
            <section className="order-2 md:order-1 md:col-span-1 space-y-4">
              <div className="rarity-card rounded-2xl p-5 shadow-2xl">
                <h3 className="text-zinc-400 text-xs font-bold mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot"></span>
                  {t('my_wallet')}
                </h3>
                <div className="flex justify-between items-center border-b border-purple-900/30 pb-3 mb-3">
                  <div>
                    <span className="text-zinc-500 text-[10px] block font-bold">{t('available_balance')}</span>
                    <span className="font-hud text-2xl font-bold text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.5)]">{availableBalance.toLocaleString()} <span className="text-xs font-bold">IQD</span></span>
                  </div>
                  <div className="text-left">
                    <span className="text-zinc-500 text-[10px] block font-bold">{t('on_hold_balance')}</span>
                    <span className="font-hud text-md font-bold text-amber-400 block drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]">{onHoldBalance.toLocaleString()} <span className="text-xs">IQD</span></span>
                    <button onClick={() => setShowHoldModal(true)} className="text-[10px] bg-amber-500/10 border border-amber-600/30 text-amber-400 px-2 py-0.5 rounded mt-1 hover:bg-amber-500/20 transition-all">{t('view_holds')}</button>
                  </div>
                </div>
                <button onClick={() => { setActiveTab('add-funds'); setPaymentMethod(null); }} className="glow-btn w-full text-white font-semibold py-2 rounded-xl text-xs transition-all">
                  {t('add_funds_btn')}
                </button>
                <button
                  onClick={() => { setActiveTab('withdraw'); setWithdrawMethod(null); setWithdrawMessage({ text: '', type: '' }); }}
                  disabled={availableBalance <= 0}
                  className="w-full bg-black/40 border border-zinc-800 text-zinc-300 font-semibold py-2 rounded-xl text-xs hover:bg-zinc-800/60 hover:border-purple-800/50 transition-all mt-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t('withdraw_btn')}
                </button>
              </div>

              {/* Functional Tab Selection Side Bar Links — vertical list top-to-bottom on every screen size */}
              <nav className="bg-[#0d0d14] border border-zinc-800/80 rounded-2xl p-2 md:p-3 flex flex-col gap-1 md:gap-0 md:space-y-1">
                <button onClick={() => setActiveTab('all-accounts')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'all-accounts' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_all_accounts')}</button>
                <button onClick={() => setActiveTab('my-favorites')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'my-favorites' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_favorites')}</button>
                <button onClick={() => setActiveTab('publish-for-sale')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'publish-for-sale' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_publish')}</button>
                <button onClick={() => setActiveTab('purchased-history')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'purchased-history' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_purchases')}</button>
                <button onClick={() => setActiveTab('my-posted-sales')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'my-posted-sales' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_my_posts')}</button>
                <button onClick={() => setActiveTab('add-funds')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'add-funds' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_add_funds')}</button>
                <button onClick={() => setActiveTab('withdraw')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'withdraw' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_withdraw')}</button>
                <button onClick={() => setActiveTab('transfer-balance')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'transfer-balance' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_transfer')}</button>
                <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'settings' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_settings')}</button>
                <button onClick={() => setActiveTab('admin-messages')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all relative ${activeTab === 'admin-messages' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>
                  {t('nav_admin_messages')}
                  {notifications.some(n => !n.is_read && n.conversation_id) && (
                    <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1.5 right-1.5 md:top-auto md:left-3 md:right-auto shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span>
                  )}
                </button>
                <button onClick={() => setActiveTab('tutorial')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'tutorial' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_tutorial')}</button>
                <button onClick={() => setActiveTab('creator-contacts')} className={`w-full flex items-center gap-2 md:gap-3 px-3.5 md:px-4 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold text-right transition-all ${activeTab === 'creator-contacts' ? 'glow-btn text-white' : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-purple-300'}`}>{t('nav_creator_contacts')}</button>
              </nav>
            </section>

            {/* Main Interactive App Area Content Components */}
            <section className="order-1 md:order-2 md:col-span-3 space-y-4">
              {activeTab === 'all-accounts' && (() => {
                const visibleMarketplaceItems = allMarketplaceItems
                  .filter(item => item.seller_id !== session.user.id)
                  .filter(item => marketplaceGameFilter === 'all' || (item.game || 'fortnite') === marketplaceGameFilter);
                return (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {[
                      { key: 'all', label: t('filter_all'), activeClass: 'bg-purple-600 border-purple-400 text-white shadow-[0_0_20px_-4px_rgba(192,132,252,0.7)]' },
                      { key: 'fortnite', label: `${GAMES.fortnite.emoji} ${GAMES.fortnite.label}`, activeClass: 'bg-sky-600 border-sky-400 text-white shadow-[0_0_20px_-4px_rgba(56,189,248,0.7)]' },
                      { key: 'rainbow6', label: `${GAMES.rainbow6.emoji} ${GAMES.rainbow6.label}`, activeClass: 'bg-orange-600 border-orange-400 text-white shadow-[0_0_20px_-4px_rgba(251,146,60,0.7)]' },
                    ].map(f => (
                      <button
                        key={f.key}
                        onClick={() => setMarketplaceGameFilter(f.key)}
                        className={`text-sm sm:text-base font-black px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl border-2 transition-all ${marketplaceGameFilter === f.key ? f.activeClass : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-600'}`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {visibleMarketplaceItems.length === 0 ? (
                    <div className="bg-zinc-900/40 border border-dashed border-zinc-800 rounded-3xl p-12 text-center min-h-[350px] flex flex-col items-center justify-center">
                      <div className="text-2xl mb-2">⛏️</div>
                      <h3 className="text-md font-bold text-zinc-300">{t('no_accounts_available')}</h3>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs text-zinc-400 font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 live-dot"></span>
                        📦 {visibleMarketplaceItems.length} {t('accounts_available_now')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {visibleMarketplaceItems.map(item => {
                          const imgs = item.image_urls && item.image_urls.length > 0 ? item.image_urls : (item.image_url ? [item.image_url] : (item.inventory_image_url ? [item.inventory_image_url] : []));
                          const currentIdx = (cardImgIndex[item.id] || 0) % (imgs.length || 1);
                          const myOfferPrice = myOffersMap[item.id];
                          const displayPrice = myOfferPrice != null ? myOfferPrice : item.price;
                          const hasPriceDrop = (item.original_price && Number(item.original_price) > Number(displayPrice)) || myOfferPrice != null;
                          const isFavorited = myFavoriteAccountIds.has(item.id);
                          const sellerOnline = onlineUserIds.has(item.seller_id);
                          return (
                          <div 
                            key={item.id} 
                            onClick={() => setSelectedProduct(item)}
                            className="rarity-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer relative"
                          >
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id, item.title); }}
                              title={isFavorited ? t('remove_from_favorites') : t('add_to_favorites')}
                              className="absolute top-2 left-2 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 flex items-center justify-center text-base transition-colors"
                            >
                              {isFavorited ? '❤️' : '🤍'}
                            </button>
                            {imgs.length > 0 && (
                              <div dir="ltr" className="relative">
                                <img src={imgs[currentIdx]} alt="Showcase" className="w-full h-44 object-contain bg-black border-b border-purple-900/20" />
                                {/* Preload every other image for this card (invisible, 0x0) so the
                                    browser already has them cached — switching slides then swaps
                                    instantly instead of waiting on a fresh network fetch each click. */}
                                {imgs.length > 1 && imgs.map((src, i) => i === currentIdx ? null : (
                                  <img key={src} src={src} alt="" className="hidden" loading="eager" />
                                ))}
                                {imgs.length > 1 && (
                                  <>
                                    <button 
                                      dir="ltr"
                                      onClick={(e) => { e.stopPropagation(); setCardImgIndex(prev => ({ ...prev, [item.id]: (currentIdx - 1 + imgs.length) % imgs.length })); }} 
                                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-purple-600/80 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm transition-colors"
                                    >‹</button>
                                    <button 
                                      dir="ltr"
                                      onClick={(e) => { e.stopPropagation(); setCardImgIndex(prev => ({ ...prev, [item.id]: (currentIdx + 1) % imgs.length })); }} 
                                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-purple-600/80 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm transition-colors"
                                    >›</button>
                                    <span className="font-hud absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded-full">{currentIdx + 1}/{imgs.length}</span>
                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                      {imgs.map((_, i) => (
                                        <span key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentIdx ? 'bg-purple-400 shadow-[0_0_6px_rgba(192,132,252,0.8)]' : 'bg-white/40'}`}></span>
                                      ))}
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                            <div className="p-5 flex-1 flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h4 className="font-black text-purple-300 text-base">{item.title}</h4>
                                  {myOfferPrice != null && (
                                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg flex-shrink-0">{t('special_price_badge')}</span>
                                  )}
                                </div>
                                <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{item.description || t('no_description')}</p>
                                {item.created_at && (
                                  <p className="text-[10px] text-zinc-600 mt-0.5">🕐 {new Date(item.created_at).toLocaleString()}</p>
                                )}
                                {item.seller_username && (
                                  <div className="text-[11px] text-zinc-500 mt-0.5 space-y-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <Avatar url={item.seller_avatar_url} fallbackText={item.seller_username} sizeClass="w-4 h-4" onClick={(e) => { e.stopPropagation(); openProfileModal(item.seller_id); }} />
                                      {t('seller_label')} <UsernameBadge username={item.seller_username} email={item.seller_email} avgRating={item.seller_avg_rating} reviewCount={item.seller_review_count} onClick={(e) => { e.stopPropagation(); openProfileModal(item.seller_id); }} />
                                    </div>
                                    <OnlineDot online={sellerOnline} lastSeenAt={item.seller_last_seen_at} showLabel />
                                  </div>
                                )}
                                {item.game !== 'rainbow6' && (
                                  <span className="font-hud inline-block bg-gradient-to-r from-purple-950 to-fuchsia-950 text-purple-300 border border-purple-700/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md mt-3 mr-1.5">{t('skins_count_badge_label')} {item.skins_count}</span>
                                )}
                                <span className="font-hud inline-block bg-zinc-900 text-zinc-300 border border-zinc-700/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md mt-3">
                                  {(GAMES[item.game || 'fortnite'] || GAMES.fortnite).emoji} {(GAMES[item.game || 'fortnite'] || GAMES.fortnite).label}
                                </span>
                                {item.game === 'rainbow6' && (item.inventory_check_link || item.inventory_image_url) && (
                                  <span className="font-hud inline-block bg-emerald-950 text-emerald-400 border border-emerald-800/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md mt-3 mr-1.5">{t('verified_badge')}</span>
                                )}
                              </div>
                              <div className="mt-6 flex justify-between items-center pt-3 border-t border-purple-900/20">
                                <div className="flex items-baseline gap-2 font-hud">
                                  {hasPriceDrop && (
                                    <span className="text-zinc-500 text-xs line-through">{Number(myOfferPrice != null ? item.price : item.original_price).toLocaleString()} IQD</span>
                                  )}
                                  <span className="text-emerald-400 font-bold text-lg drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]">{Number(displayPrice).toLocaleString()} IQD</span>
                                  {myOfferPrice != null && (
                                    <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg flex-shrink-0">{t('special_price_badge')}</span>
                                  )}
                                </div>
                                <span className="text-purple-300 text-xs font-bold bg-purple-950/60 border border-purple-800/40 px-3 py-1 rounded-lg">{t('view_details')}</span>
                              </div>
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
                );
              })()}

              {activeTab === 'my-favorites' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-4">
                  <h2 className="text-xl font-black text-pink-400">{t('my_favorites_title')}</h2>
                  {myFavoriteListingsLoading ? (
                    <p className="text-xs text-zinc-500 py-6 text-center">{t('loading_ellipsis')}</p>
                  ) : myFavoriteListings.length === 0 ? (
                    <div className="bg-zinc-950/40 border border-dashed border-zinc-800 rounded-2xl p-10 text-center">
                      <div className="text-2xl mb-2">🤍</div>
                      <p className="text-xs text-zinc-500">{t('no_favorites_yet')}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myFavoriteListings.map(f => {
                        const acc = f.marketplace_accounts;
                        if (!acc) return null;
                        const myOfferPrice = myOffersMap[acc.id];
                        const displayPrice = myOfferPrice != null ? myOfferPrice : acc.price;
                        return (
                          <div key={f.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                            {(acc.image_urls?.[0] || acc.image_url) && (
                              <img src={acc.image_urls?.[0] || acc.image_url} alt="" className="w-full sm:w-24 h-24 object-cover rounded-lg flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-zinc-200">{acc.title}</h4>
                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${acc.status === 'available' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                                  {acc.status === 'available' ? t('status_available') : t('status_sold')}
                                </span>
                                {myOfferPrice != null && <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-600 text-white">{t('special_price_badge')}</span>}
                              </div>
                              <div className="flex items-baseline gap-2 mt-1">
                                {myOfferPrice != null && <span className="text-zinc-500 text-xs line-through">{Number(acc.price).toLocaleString()} IQD</span>}
                                <span className="text-emerald-400 font-bold text-sm">{Number(displayPrice).toLocaleString()} IQD</span>
                              </div>
                              <div className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1.5">
                                {t('seller_label')} <UsernameBadge username={acc.seller_username} email={acc.seller_email} avgRating={acc.seller_avg_rating} reviewCount={acc.seller_review_count} onClick={() => openProfileModal(acc.seller_id)} />
                              </div>
                              <div className="mt-2">
                                {editingFavoriteNoteId === f.id ? (
                                  <div className="flex gap-2">
                                    <input
                                      type="text"
                                      value={editingFavoriteNoteText}
                                      onChange={(e) => setEditingFavoriteNoteText(e.target.value)}
                                      placeholder={t('favorite_note_placeholder')}
                                      className="flex-1 bg-zinc-900 border border-zinc-800 p-1.5 rounded-lg text-xs"
                                    />
                                    <button onClick={() => handleUpdateFavoriteNote(f.id)} className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg">✓</button>
                                    <button onClick={() => { setEditingFavoriteNoteId(null); setEditingFavoriteNoteText(''); }} className="bg-zinc-800 text-zinc-400 text-xs font-bold px-3 py-1.5 rounded-lg">✕</button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => { setEditingFavoriteNoteId(f.id); setEditingFavoriteNoteText(f.note || ''); }}
                                    className="text-[11px] text-purple-400 hover:underline"
                                  >
                                    {f.note ? `📝 "${f.note}" ${t('edit_note_suffix')}` : t('add_note_for_seller')}
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="flex sm:flex-col gap-2 flex-shrink-0">
                              <button onClick={() => setSelectedProduct(acc)} className="bg-zinc-900 hover:bg-zinc-800 text-purple-300 border border-zinc-800 text-xs font-bold px-3 py-2 rounded-xl">{t('view_btn')}</button>
                              <button onClick={() => toggleFavorite(acc.id)} className="bg-pink-950/40 hover:bg-pink-900/40 text-pink-400 border border-pink-900 text-xs font-bold px-3 py-2 rounded-xl">{t('remove_heart_btn')}</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'publish-for-sale' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
                  <div>
                    <h2 className="text-xl font-black text-purple-400">{t('publish_page_title')}</h2>                    
                  </div>

                  {isFreeSellingPromoActive && (
                    <div className="bg-gradient-to-r from-emerald-950/40 to-purple-950/40 border border-emerald-700/50 p-5 rounded-2xl text-center space-y-1">
                      <p className="text-sm font-black text-emerald-400">{t('free_selling_promo_banner_title')}</p>
                      <p className="text-xs text-zinc-400">
                        {t('free_selling_promo_banner_end_prefix')} <bdi dir="ltr">{FREE_SELLING_PROMO_END.toLocaleString()}</bdi>
                      </p>
                    </div>
                  )}

                  {!isSellerActive ? (
                    <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-2xl text-center space-y-4">
                      <p className="text-sm font-bold text-amber-500">{t('seller_pass_inactive')}</p>
                      <button onClick={handleBuySellerPass} disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-500 font-black px-6 py-3 rounded-xl text-xs">{t('buy_seller_pass_btn')}</button>
                    </div>
                  ) : (
                    <form onSubmit={handlePostAccount} className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-4">
                      <div>
                        <label className="block text-sm font-bold text-zinc-300 mb-3">{t('which_game_question')}</label>
                        <div className="grid grid-cols-2 gap-4">
                          <button
                            type="button"
                            onClick={() => setNewPostGame('fortnite')}
                            className={`flex flex-col items-center gap-2 py-5 rounded-2xl border-2 transition-all ${newPostGame === 'fortnite' ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_20px_-4px_rgba(168,85,247,0.6)] scale-[1.02]' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                          >
                            <span className="text-3xl">{GAMES.fortnite.emoji}</span>
                            <span className="text-base font-black">{GAMES.fortnite.label}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewPostGame('rainbow6')}
                            className={`flex flex-col items-center gap-2 py-5 rounded-2xl border-2 transition-all ${newPostGame === 'rainbow6' ? 'bg-amber-600/20 border-amber-500 text-amber-300 shadow-[0_0_20px_-4px_rgba(245,158,11,0.6)] scale-[1.02]' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'}`}
                          >
                            <span className="text-3xl">{GAMES.rainbow6.emoji}</span>
                            <span className="text-base font-black">{GAMES.rainbow6.label}</span>
                          </button>
                        </div>
                      </div>

                      <div className={`grid grid-cols-1 ${newPostGame === 'rainbow6' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-4`}>
                        <div>
                          <label className="block text-xs font-bold text-zinc-400 mb-1">{t('account_title_label')}</label>
                          <input type="text" required value={newPostTitle} onChange={(e) => setNewPostTitle(e.target.value)} placeholder={newPostGame === 'rainbow6' ? t('account_title_placeholder_r6') : t('account_title_placeholder_fn')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-zinc-400 mb-1">{t('sale_price_label')}</label>
                          <input type="number" required min="1000" step="1000" value={newPostPrice} onChange={(e) => setNewPostPrice(e.target.value)} placeholder={t('sale_price_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
                        </div>
                        {newPostGame !== 'rainbow6' && (
                          <div>
                            <label className="block text-xs font-bold text-zinc-400 mb-1">{t('total_skins_label')}</label>
                            <input type="number" required value={newPostSkins} onChange={(e) => setNewPostSkins(e.target.value)} placeholder={t('total_skins_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
                          </div>
                        )}
                      </div>

                      <div className="p-4 bg-purple-950/10 border-2 border-purple-800/40 rounded-xl">
                        <label className="block text-sm font-black text-purple-300 mb-1">{t('account_images_label')}</label>
                        <FileUploadBox 
                          id="post-images-upload"
                          accept="image/*"
                          multiple
                          required={newPostAttachments.length === 0}
                          onChange={(e) => setNewPostAttachments(Array.from(e.target.files || []))}
                          files={newPostAttachments}
                          icon="🖼️"
                          label={t('choose_images_label')}
                          hint={t('choose_images_hint')}
                        />
                        <ImageReorderPreview files={newPostAttachments} onChange={setNewPostAttachments} />
                        {newPostAttachments.length > 1 && (
                          <p className="text-[10px] text-zinc-500 mt-1">{t('reorder_images_hint')}</p>
                        )}
                      </div>

                      {newPostGame === 'rainbow6' && (
                        <p className="text-center text-2xl font-black text-amber-400">{t('or_divider')}</p>
                      )}

                      {newPostGame === 'rainbow6' && (
                        <div className="p-4 bg-zinc-900 border border-amber-900/40 rounded-xl space-y-3">
                          <label className="block text-xs font-bold text-amber-400">
                            {t('check_link_section_label')}
                          </label>
                          <div>
                            <label className="block text-[11px] text-zinc-400 mb-1">{t('check_link_label')} {SIEGE_CHECK_DOMAIN})</label>
                            <input
                              type="url"
                              dir="ltr"
                              value={newPostCheckLink}
                              onChange={(e) => setNewPostCheckLink(e.target.value)}
                              placeholder={`https://${SIEGE_CHECK_DOMAIN}/...`}
                              className="w-full bg-zinc-950 border border-zinc-800 p-4 rounded-xl text-sm text-white text-left"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">{t('account_desc_label')}</label>
                        <textarea value={newPostDesc} onChange={(e) => setNewPostDesc(e.target.value)} placeholder={t('account_desc_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-white h-16 resize-none" />
                      </div>

                      <div className="p-4 bg-zinc-900 border border-purple-900/40 rounded-xl space-y-2">
                        <label className="block text-xs font-bold text-purple-400">{t('private_details_label')}</label>
                        <textarea 
                          required 
                          value={unifiedAccountDetails} 
                          onChange={(e) => setUnifiedAccountDetails(e.target.value)}
                          placeholder={
                            newPostGame === 'rainbow6'
                              ? t('private_details_placeholder_r6')
                              : t('private_details_placeholder_fn')
                          }
                          className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-xs font-mono text-left text-white h-24"
                          dir="ltr"
                        />
                      </div>

                      <button type="submit" disabled={isSubmitting} className="w-full bg-purple-600 py-3 rounded-xl text-xs font-bold">{isSubmitting ? t('uploading_images_btn') : t('publish_account_btn')}</button>
                    </form>
                  )}
                  {actionMessage.text && <div className="p-3 bg-zinc-950 rounded-xl text-xs font-bold text-purple-400">{actionMessage.text}</div>}
                </div>
              )}

              {activeTab === 'purchased-history' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-4">
                  <h2 className="text-xl font-black text-emerald-400">{t('purchase_history_title')}</h2>
                  {myPurchasedAccounts.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-6 text-center">{t('no_accounts_purchased')}</p>
                  ) : (
                    <div className="space-y-3">
                      {myPurchasedAccounts.map(p => (
                        <div key={p.id} className="bg-zinc-950 border border-zinc-800 p-5 rounded-xl space-y-3">
                          <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-zinc-200">{p.title}</h4>
                              <span className="font-hud text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-700/40">
                                {(GAMES[p.game || 'fortnite'] || GAMES.fortnite).emoji} {(GAMES[p.game || 'fortnite'] || GAMES.fortnite).label}
                              </span>
                            </div>
                            <span className="text-sm font-black text-emerald-400">{Number(p.price_paid).toLocaleString()} IQD</span>
                          </div>
                          <div className="flex flex-wrap justify-between items-center gap-2 text-[11px] text-zinc-500">
                            <span>{t('seller_label')} <UsernameBadge username={p.marketplace_accounts?.seller_username || p.seller_username} email={p.marketplace_accounts?.seller_email || p.seller_email} onClick={() => openProfileModal(p.seller_id)} /></span>
                            <span>🕒 {p.purchased_at ? new Date(p.purchased_at).toLocaleString() : '—'}</span>
                          </div>
                          <div className="bg-zinc-900 p-3 rounded-lg text-xs font-mono text-zinc-300 whitespace-pre-wrap text-left" dir="ltr">
                            <p className="text-purple-400 font-bold text-right mb-2" dir="rtl">{t('purchased_private_details_label')}</p>
                            {p.unified_details || `${p.account_email}\n${p.account_epic}`}
                          </div>

                          {p.payment_status === 'on_hold' && (
                            <div className="bg-amber-950/30 border border-amber-900/60 rounded-lg p-3 text-[11px] text-amber-400 flex items-center gap-2">
                              {t('on_hold_purchase_notice')}
                            </div>
                          )}
                          {p.payment_status === 'released' && (
                            <div className="bg-emerald-950/30 border border-emerald-900/60 rounded-lg p-3 text-[11px] text-emerald-400">
                              {t('payment_released_notice')}
                            </div>
                          )}
                          {p.payment_status === 'cancelled' && (
                            <div className="bg-red-950/30 border border-red-900/60 rounded-lg p-3 text-[11px] text-red-400">
                              {t('purchase_cancelled_notice')}
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <button 
                              onClick={() => {
                                setSelectedProduct({ id: p.account_id || p.id, title: p.title, price: p.price_paid, description: p.marketplace_accounts?.description, status: 'sold' });
                              }} 
                              className="bg-zinc-900 hover:bg-zinc-800 text-xs py-2 rounded-xl text-purple-400 font-bold"
                            >
                              {t('chat_short_btn')}
                            </button>
                            {p.payment_status !== 'cancelled' && (
                              <button
                                onClick={() => handleConfirmPurchaseReceived(p.id)}
                                disabled={confirmingPurchaseId === p.id}
                                className="bg-emerald-700 hover:bg-emerald-600 text-xs py-2 rounded-xl text-white font-bold disabled:opacity-50"
                              >
                                {confirmingPurchaseId === p.id ? t('waiting_ellipsis') : t('confirm_purchase_btn')}
                              </button>
                            )}
                            <button
                              onClick={() => { setReportingPurchase(p); setReportDescription(''); }}
                              className="bg-red-950/60 hover:bg-red-900/40 text-red-400 border border-red-900 text-xs py-2 rounded-xl font-bold"
                            >
                              {t('report_issue_btn')}
                            </button>
                          </div>
                          {p.payment_status !== 'cancelled' && (
                            myReviewedPurchaseIds.has(p.id) ? (
                              <div className="text-[11px] text-amber-400 font-bold text-center pt-1">{t('review_sent_thanks')}</div>
                            ) : (
                              <button
                                onClick={() => openReviewModal(p)}
                                className="w-full bg-amber-950/40 hover:bg-amber-900/40 text-amber-400 border border-amber-800 text-xs py-2 rounded-xl font-bold"
                              >
                                {t('rate_this_purchase_btn')}
                              </button>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'my-posted-sales' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-4">
                  <h2 className="text-xl font-black text-amber-500">{t('manage_listings_title')}</h2>
                  {mySellingAccounts.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-6 text-center">{t('no_listings_yet')}</p>
                  ) : (
                    <div className="space-y-3">
                      {mySellingAccounts.map(s => {
                        const saleRecord = s.status === 'sold' ? holdTransactions.find(h => h.account_id === s.id) : null;
                        return (
                        <div key={s.id} className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                          <div>
                            <h4 className="text-sm font-bold text-zinc-200">{s.title}</h4>
                            <div className="flex gap-2 items-center mt-1 flex-wrap">
                              <span className="text-xs font-bold text-purple-400">{Number(s.price).toLocaleString()} IQD</span>
                              <span className="text-zinc-700">•</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${s.status === 'sold' ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'}`}>
                                {s.status === 'sold' ? t('status_sold') : t('status_available')}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-zinc-900 text-zinc-400 border border-zinc-800">
                                {(GAMES[s.game || 'fortnite'] || GAMES.fortnite).emoji} {(GAMES[s.game || 'fortnite'] || GAMES.fortnite).label}
                              </span>
                            </div>
                            {saleRecord && (
                              <div className="text-[11px] text-zinc-500 mt-1.5 space-y-0.5">
                                <p>{t('buyer_label')} <UsernameBadge username={saleRecord.buyer_username || t('buyer_fallback_name')} email={saleRecord.buyer_email} onClick={() => openProfileModal(saleRecord.buyer_id)} /></p>
                                <p>{t('sold_at_prefix')} {saleRecord.purchased_at ? new Date(saleRecord.purchased_at).toLocaleString() : '—'}</p>
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <button onClick={() => setSelectedProduct(s)} className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs px-3 py-1.5 rounded-xl">{t('chat_short_btn')}</button>
                            {s.status !== 'sold' && (
                              <>
                                <button onClick={() => openListingFavorites(s.id)} className="bg-pink-950/40 hover:bg-pink-900/40 text-pink-400 border border-pink-900 text-xs font-bold px-3 py-1.5 rounded-xl">{t('view_favoriters_btn')}</button>
                                <button onClick={() => openEditPost(s)} className="bg-zinc-900 hover:bg-zinc-800 text-purple-400 border border-zinc-800 text-xs font-bold px-3 py-1.5 rounded-xl">{t('edit_btn')}</button>
                                <button onClick={() => handleDeletePost(s.id)} className="bg-red-950/60 hover:bg-red-900/40 text-red-400 border border-red-900 text-xs font-bold px-3 py-1.5 rounded-xl">{t('delete_post_btn')}</button>
                              </>
                            )}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'add-funds' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-emerald-400 mb-6">{t('add_funds_title')}</h2>

                  {depositShortfallNote && (
                    <div className="bg-amber-950/30 border border-amber-800 text-amber-300 p-4 rounded-2xl mb-6 flex items-start justify-between gap-3">
                      <p className="text-sm font-bold leading-relaxed">
                        {t('deposit_note_add_prefix')}
                        <bdi dir="ltr">{depositShortfallNote.amount.toLocaleString()} IQD</bdi>
                        {t('deposit_note_add_suffix')} {depositShortfallNote.purpose}.
                      </p>
                      <button onClick={() => setDepositShortfallNote(null)} className="text-amber-500 hover:text-amber-300 font-bold flex-shrink-0">✕</button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div onClick={() => setPaymentMethod('fastpay')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${paymentMethod === 'fastpay' ? 'border-emerald-500 bg-emerald-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>📱 {t('pm_fastpay')}</div>
                    <div onClick={() => setPaymentMethod('fib')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${paymentMethod === 'fib' ? 'border-sky-500 bg-sky-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>🏦 {t('pm_fib')}</div>
                    <div onClick={() => setPaymentMethod('asiacell')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${paymentMethod === 'asiacell' ? 'border-purple-500 bg-purple-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>🔑 {t('pm_asiacell_code')}</div>
                    <div onClick={() => setPaymentMethod('korek')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${paymentMethod === 'korek' ? 'border-orange-500 bg-orange-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>🔑 {t('pm_korek_code')}</div>
                  </div>

                  {paymentMethod === 'fastpay' && (
                    <form onSubmit={handleFastPaySubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                      <PaymentNumberBox color="emerald" number={YOUR_FASTPAY_NUMBER} />
                      <input type="number" required value={fastPayAmount} onChange={(e) => setFastPayAmount(e.target.value)} placeholder={t('amount_iqd_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                      <FileUploadBox 
                        id="fastpay-receipt-upload"
                        accept="image/*"
                        required
                        onChange={(e) => setReceiptFile(e.target.files[0])}
                        files={receiptFile ? [receiptFile] : []}
                        icon="📎"
                        label={t('click_add_receipt_image')}
                      />
                      <button type="submit" disabled={isSubmitting} className="w-full bg-emerald-600 py-2.5 rounded-xl text-xs font-bold">{t('submit_transfer_receipt_btn')}</button>
                    </form>
                  )}

                  {paymentMethod === 'fib' && (
                    <form onSubmit={handleFibSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                      <PaymentNumberBox color="sky" number={YOUR_FIB_NUMBER} />
                      <div className="bg-amber-950/30 border border-amber-900/40 text-amber-400 text-[11px] p-3 rounded-xl leading-relaxed">
                        {t('fib_white_screenshot_warning')}
                      </div>
                      <input type="number" required value={fibAmount} onChange={(e) => setFibAmount(e.target.value)} placeholder={t('amount_iqd_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                      <input type="text" dir="ltr" value={fibReferenceCode} onChange={(e) => setFibReferenceCode(e.target.value)} placeholder={t('fib_name_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                      <FileUploadBox 
                        id="fib-receipt-upload"
                        accept="image/*"
                        onChange={(e) => setFibReceiptFile(e.target.files[0])}
                        files={fibReceiptFile ? [fibReceiptFile] : []}
                        icon="📎"
                        label={t('click_add_image_optional')}
                      />
                      <button type="submit" disabled={isSubmitting} className="w-full bg-sky-600 hover:bg-sky-500 py-2.5 rounded-xl text-xs font-bold">{t('submit_request_btn')}</button>
                    </form>
                  )}

                  {paymentMethod === 'asiacell' && (
                    <div className="space-y-4">
                      {!asiacellSubMethod ? (
                        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-3">
                          <p className="text-sm text-center text-purple-300 font-bold mb-2">{t('choose_deposit_method_title')}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button type="button" onClick={() => setAsiacellSubMethod('pin')} className="border border-zinc-800 hover:border-purple-500 bg-zinc-900 p-4 rounded-xl text-sm font-bold transition-all">{t('send_pin_code_option')}</button>
                            <button type="button" onClick={() => setAsiacellSubMethod('number')} className="border border-zinc-800 hover:border-purple-500 bg-zinc-900 p-4 rounded-xl text-sm font-bold transition-all">{t('send_to_number_option')}</button>
                          </div>
                        </div>
                      ) : asiacellSubMethod === 'pin' ? (
                        <form onSubmit={handleAsiacellSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <button type="button" onClick={() => setAsiacellSubMethod(null)} className="text-xs text-zinc-500 hover:text-zinc-300">{t('go_back_btn')}</button>
                          <div className="bg-purple-950/20 border border-purple-900/40 text-purple-300 text-[11px] p-3 rounded-xl leading-relaxed">
                            {t('card_5000_discount_notice')}
                          </div>
                          <input type="number" required min="5000" step="5000" value={asiacellValue} onChange={(e) => setAsiacellValue(e.target.value)} placeholder={t('card_value_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                          {isValidFiveThousand(asiacellValue) && (
                            <p className="text-xs text-center text-emerald-400 font-bold">{t('amount_received_label')} {calculateCardCredit(asiacellValue).toLocaleString()} IQD</p>
                          )}
                          <input type="text" dir="ltr" required value={asiacellCode} onChange={(e) => setAsiacellCode(e.target.value)} placeholder={t('asiacell_code_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm text-center font-mono" />
                          <button type="submit" disabled={isSubmitting} className="w-full bg-purple-600 hover:bg-purple-500 py-2.5 rounded-xl text-xs font-bold">{t('submit_asiacell_code_btn')}</button>
                        </form>
                      ) : (
                        <form onSubmit={handleAsiacellNumberSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <button type="button" onClick={() => setAsiacellSubMethod(null)} className="text-xs text-zinc-500 hover:text-zinc-300">{t('go_back_btn')}</button>
                          <div className="bg-purple-950/20 border border-purple-900/40 text-purple-300 text-[11px] p-3 rounded-xl leading-relaxed">
                            {t('card_5000_discount_notice')}
                          </div>
                          <PaymentNumberBox color="purple" number={YOUR_ASIACELL_NUMBER} />
                          <input type="number" required min="5000" step="5000" value={asiacellNumberAmount} onChange={(e) => setAsiacellNumberAmount(e.target.value)} placeholder={t('amount_iqd_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                          {isValidFiveThousand(asiacellNumberAmount) && (
                            <p className="text-xs text-center text-emerald-400 font-bold">{t('amount_received_label')} {calculateCardCredit(asiacellNumberAmount).toLocaleString()} IQD</p>
                          )}
                          <FileUploadBox
                            id="asiacell-number-receipt-upload"
                            accept="image/*"
                            required
                            onChange={(e) => setAsiacellNumberReceipt(e.target.files[0])}
                            files={asiacellNumberReceipt ? [asiacellNumberReceipt] : []}
                            icon="📎"
                            label={t('transaction_screenshot_label')}
                          />
                          <button type="submit" disabled={isSubmitting} className="w-full bg-purple-600 hover:bg-purple-500 py-2.5 rounded-xl text-xs font-bold">{t('submit_transfer_receipt_btn')}</button>
                        </form>
                      )}
                    </div>
                  )}

                  {paymentMethod === 'korek' && (
                    <div className="space-y-4">
                      {!korekSubMethod ? (
                        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-3">
                          <p className="text-sm text-center text-orange-300 font-bold mb-2">{t('choose_deposit_method_title')}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button type="button" onClick={() => setKorekSubMethod('pin')} className="border border-zinc-800 hover:border-orange-500 bg-zinc-900 p-4 rounded-xl text-sm font-bold transition-all">{t('send_pin_code_option')}</button>
                            <button type="button" onClick={() => setKorekSubMethod('number')} className="border border-zinc-800 hover:border-orange-500 bg-zinc-900 p-4 rounded-xl text-sm font-bold transition-all">{t('send_to_number_option')}</button>
                          </div>
                        </div>
                      ) : korekSubMethod === 'pin' ? (
                        <form onSubmit={handleKorekSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <button type="button" onClick={() => setKorekSubMethod(null)} className="text-xs text-zinc-500 hover:text-zinc-300">{t('go_back_btn')}</button>
                          <div className="bg-orange-950/20 border border-orange-900/40 text-orange-300 text-[11px] p-3 rounded-xl leading-relaxed">
                            {t('card_5000_discount_notice')}
                          </div>
                          <input type="number" required min="5000" step="5000" value={korekValue} onChange={(e) => setKorekValue(e.target.value)} placeholder={t('card_value_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                          {isValidFiveThousand(korekValue) && (
                            <p className="text-xs text-center text-emerald-400 font-bold">{t('amount_received_label')} {calculateCardCredit(korekValue).toLocaleString()} IQD</p>
                          )}
                          <input type="text" dir="ltr" required value={korekCode} onChange={(e) => setKorekCode(e.target.value)} placeholder={t('korek_code_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm text-center font-mono" />
                          <button type="submit" disabled={isSubmitting} className="w-full bg-orange-600 hover:bg-orange-500 py-2.5 rounded-xl text-xs font-bold">{t('submit_korek_code_btn')}</button>
                        </form>
                      ) : (
                        <form onSubmit={handleKorekNumberSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <button type="button" onClick={() => setKorekSubMethod(null)} className="text-xs text-zinc-500 hover:text-zinc-300">{t('go_back_btn')}</button>
                          <div className="bg-orange-950/20 border border-orange-900/40 text-orange-300 text-[11px] p-3 rounded-xl leading-relaxed">
                            {t('card_5000_discount_notice')}
                          </div>
                          <PaymentNumberBox color="orange" number={YOUR_KOREK_NUMBER} />
                          <input type="number" required min="5000" step="5000" value={korekNumberAmount} onChange={(e) => setKorekNumberAmount(e.target.value)} placeholder={t('amount_iqd_placeholder')} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                          {isValidFiveThousand(korekNumberAmount) && (
                            <p className="text-xs text-center text-emerald-400 font-bold">{t('amount_received_label')} {calculateCardCredit(korekNumberAmount).toLocaleString()} IQD</p>
                          )}
                          <FileUploadBox
                            id="korek-number-receipt-upload"
                            accept="image/*"
                            required
                            onChange={(e) => setKorekNumberReceipt(e.target.files[0])}
                            files={korekNumberReceipt ? [korekNumberReceipt] : []}
                            icon="📎"
                            label={t('transaction_screenshot_label')}
                          />
                          <button type="submit" disabled={isSubmitting} className="w-full bg-orange-600 hover:bg-orange-500 py-2.5 rounded-xl text-xs font-bold">{t('submit_transfer_receipt_btn')}</button>
                        </form>
                      )}
                    </div>
                  )}

                  {paymentMessage.text && <div className="mt-4 text-xs font-bold text-purple-400">{paymentMessage.text}</div>}
                </div>
              )}

              {activeTab === 'withdraw' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-amber-500 mb-2">{t('withdraw_funds_title')}</h2>
                  <p className="text-xs text-zinc-500 mb-6">
                    {t('available_to_withdraw_prefix')} <span className="text-emerald-400 font-black">{availableBalance.toLocaleString()} IQD</span>
                  </p>

                  {availableBalance <= 0 ? (
                    <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-2xl text-center text-xs text-zinc-500">
                      {t('no_balance_to_withdraw')}
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        <div onClick={() => setWithdrawMethod('fastpay')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${withdrawMethod === 'fastpay' ? 'border-emerald-500 bg-emerald-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>📱 {t('pm_fastpay')}</div>
                        <div onClick={() => setWithdrawMethod('fib')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${withdrawMethod === 'fib' ? 'border-sky-500 bg-sky-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>🏦 {t('pm_fib')}</div>
                        <div onClick={() => setWithdrawMethod('asiacell')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${withdrawMethod === 'asiacell' ? 'border-purple-500 bg-purple-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>📶 {t('pm_asiacell_withdraw')}</div>
                        <div onClick={() => setWithdrawMethod('korek')} className={`border p-5 rounded-2xl cursor-pointer transition-all bg-zinc-950/40 ${withdrawMethod === 'korek' ? 'border-orange-500 bg-orange-950/10' : 'border-zinc-800 hover:border-zinc-700'}`}>📶 {t('pm_korek_withdraw')}</div>
                      </div>

                      {withdrawMethod && (
                        <form onSubmit={handleWithdrawSubmit} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                          <p className="text-sm text-center text-amber-500 font-black">{t('selected_method_prefix')} {WITHDRAW_METHOD_LABELS[withdrawMethod]}</p>
                          <div>
                            <label className="block text-xs font-bold text-zinc-400 mb-1">{t('withdraw_amount_label')}</label>
                            <input
                              type="number"
                              required
                              min="1"
                              max={availableBalance}
                              value={withdrawAmount}
                              onChange={(e) => setWithdrawAmount(e.target.value)}
                              placeholder={`${t('max_prefix')} ${availableBalance.toLocaleString()} IQD`}
                              className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-zinc-400 mb-1">{t('phone_number_label')}</label>
                            <input
                              type="tel"
                              required
                              value={withdrawPhoneNumber}
                              onChange={(e) => setWithdrawPhoneNumber(e.target.value)}
                              placeholder={t('phone_number_placeholder')}
                              className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm"
                              dir="ltr"
                            />
                          </div>
                          <button type="submit" disabled={isSubmitting} className="w-full bg-amber-600 hover:bg-amber-500 py-2.5 rounded-xl text-xs font-bold">
                            {isSubmitting ? t('sending_ellipsis') : t('submit_withdraw_request_btn')}
                          </button>
                        </form>
                      )}
                    </>
                  )}

                  {withdrawMessage.text && (
                    <div className={`mt-4 text-xs font-bold ${withdrawMessage.type === 'error' ? 'text-red-400' : 'text-purple-400'}`}>{withdrawMessage.text}</div>
                  )}
                </div>
              )}

              {activeTab === 'transfer-balance' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-purple-400 mb-2">{t('transfer_balance_title')}</h2>
                  <p className="text-xs text-zinc-500 mb-6">
                    {t('available_balance_prefix')} <span className="text-emerald-400 font-black">{availableBalance.toLocaleString()} IQD</span>
                  </p>

                  {availableBalance <= 0 ? (
                    <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-2xl text-center text-xs text-zinc-500">
                      {t('no_balance_to_send')}
                    </div>
                  ) : !transferRecipient ? (
                    <form onSubmit={handleLookupTransferRecipient} className="space-y-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                      <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">{t('recipient_username_label')}</label>
                        <input
                          type="text"
                          dir="ltr"
                          required
                          value={transferUsername}
                          onChange={(e) => setTransferUsername(e.target.value)}
                          placeholder={t('recipient_username_placeholder')}
                          className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-400 mb-1">{t('transfer_amount_label')}</label>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {[1000, 2000, 3000, 5000, 10000].map(preset => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setTransferAmount(String(preset))}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${Number(transferAmount) === preset ? 'bg-purple-600 border-purple-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                            >
                              {preset.toLocaleString()}
                            </button>
                          ))}
                        </div>
                        <input
                          type="number"
                          required
                          min="1"
                          max={availableBalance}
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                          placeholder={`${t('max_prefix')} ${availableBalance.toLocaleString()} IQD`}
                          className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm"
                        />
                      </div>
                      <button type="submit" disabled={transferLookupLoading} className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 py-2.5 rounded-xl text-xs font-bold">
                        {transferLookupLoading ? t('checking_ellipsis') : t('search_user_btn')}
                      </button>
                    </form>
                  ) : (
                    <div className="bg-zinc-950 border border-purple-900/60 p-6 rounded-2xl space-y-4">
                      <p className="text-sm text-center text-zinc-300">
                        {t('confirm_send_prefix')} <span className="text-emerald-400 font-black">{Number(transferAmount).toLocaleString()} IQD</span> {t('confirm_send_to')}{' '}
                        <UsernameBadge username={transferRecipient.username} email={transferRecipient.email} />؟
                      </p>
                      <p className="text-[11px] text-amber-500 text-center">{t('action_irreversible_warning')}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={handleConfirmTransfer}
                          disabled={transferSubmitting}
                          className="bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
                        >
                          {transferSubmitting ? t('sending_ellipsis') : t('confirm_yes_send_btn')}
                        </button>
                        <button
                          onClick={() => setTransferRecipient(null)}
                          disabled={transferSubmitting}
                          className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold py-2.5 rounded-xl text-sm"
                        >
                          {t('go_back_btn')}
                        </button>
                      </div>
                    </div>
                  )}

                  {transferMessage.text && (
                    <div className={`mt-4 text-xs font-bold ${transferMessage.type === 'error' ? 'text-red-400' : 'text-purple-400'}`}>{transferMessage.text}</div>
                  )}
                </div>
              )}


              {activeTab === 'settings' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
                  <div className="space-y-3 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                    <label className="block text-xs font-bold text-zinc-400">{t('profile_picture_label')}</label>
                    <div className="flex items-center gap-4">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="Profile avatar" className="w-16 h-16 rounded-full object-cover border-2 border-purple-500 flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-2xl flex-shrink-0">👤</div>
                      )}
                      <div className="flex-1">
                        <FileUploadBox 
                          id="avatar-upload"
                          accept="image/*"
                          onChange={(e) => setAvatarFile(e.target.files[0])}
                          files={avatarFile ? [avatarFile] : []}
                          icon="🖼️"
                          label={t('click_change_image')}
                        />
                      </div>
                    </div>
                    {avatarFile && (
                      <button 
                        type="button" 
                        onClick={handleAvatarUpload} 
                        disabled={avatarUploading}
                        className="w-full bg-purple-600 hover:bg-purple-500 py-2.5 rounded-xl text-xs font-bold"
                      >
                        {avatarUploading ? t('uploading_ellipsis') : t('save_image_btn')}
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleUpdateUsername} className="space-y-3 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                    <label className="block text-xs font-bold text-zinc-400">{t('username_field_label')}</label>
                    <input type="text" dir="ltr" pattern="[a-zA-Z0-9_ -]{4,20}" title={t('username_field_title')} value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-sm" />
                    <p className="text-[10px] text-zinc-500">{t('username_hint')}</p>
                    <p className="text-[10px] text-zinc-500">{t('username_cost_hint_prefix')} {USERNAME_CHANGE_COST} {t('username_cost_hint_suffix')}</p>
                    <button type="submit" className="bg-purple-600 px-4 py-2 rounded-xl text-xs font-bold">{t('change_username_btn')}</button>
                  </form>
                  
                  <form onSubmit={handleUpdatePassword} className="space-y-3 bg-zinc-950 p-6 rounded-2xl border border-zinc-800">
                    <h3 className="text-sm font-bold text-purple-400">{t('change_password_title')}</h3>
                    
                    <div>
                      <label className="block text-xs font-bold text-zinc-400 mb-1">{t('current_password_label')}</label>
                      <div className="relative">
                        <input type={showCurrentPassword ? 'text' : 'password'} dir="ltr" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 pl-10 rounded-xl text-sm" placeholder="••••••••" />
                        <button type="button" onClick={() => setShowCurrentPassword(v => !v)} tabIndex={-1} className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-sm">{showCurrentPassword ? '🙈' : '👁️'}</button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-400 mb-1">{t('new_password_label')}</label>
                      <div className="relative">
                        <input type={showNewPassword ? 'text' : 'password'} dir="ltr" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 pl-10 rounded-xl text-sm" placeholder="••••••••" />
                        <button type="button" onClick={() => setShowNewPassword(v => !v)} tabIndex={-1} className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-sm">{showNewPassword ? '🙈' : '👁️'}</button>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1">{t('password_hint')}</p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-zinc-400 mb-1">{t('confirm_new_password_label')}</label>
                      <div className="relative">
                        <input type={showConfirmPassword ? 'text' : 'password'} dir="ltr" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 p-2.5 pl-10 rounded-xl text-sm" placeholder="••••••••" />
                        <button type="button" onClick={() => setShowConfirmPassword(v => !v)} tabIndex={-1} className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-sm">{showConfirmPassword ? '🙈' : '👁️'}</button>
                      </div>
                    </div>
                    
                    <button type="submit" className="bg-purple-600 px-4 py-2 rounded-xl text-xs font-bold">{t('change_password_btn')}</button>
                  </form>
                </div>
              )}

              {activeTab === 'tutorial' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-purple-400 mb-2">{t('tutorial_title')}</h2>
                  <p className="text-xs text-zinc-500 mb-6">{t('tutorial_subtitle')}</p>
                  <div className="space-y-3">
                    {[
                      { key: 'publish', q: t('tutorial_q_publish'), a: t('tutorial_a_publish'), img: TUTORIAL_IMAGES.publish },
                      { key: 'buy', q: t('tutorial_q_buy'), a: t('tutorial_a_buy'), img: TUTORIAL_IMAGES.buy },
                      { key: 'addbalance', q: t('tutorial_q_addbalance'), a: t('tutorial_a_addbalance'), img: TUTORIAL_IMAGES.addbalance },
                      { key: 'withdraw', q: t('tutorial_q_withdraw'), a: t('tutorial_a_withdraw'), img: TUTORIAL_IMAGES.withdraw },
                      { key: 'favorites', q: t('tutorial_q_favorites'), a: t('tutorial_a_favorites'), img: TUTORIAL_IMAGES.favorites },
                      { key: 'mylistings', q: t('tutorial_q_mylistings'), a: t('tutorial_a_mylistings'), img: TUTORIAL_IMAGES.mylistings },
                      { key: 'transfer', q: t('tutorial_q_transfer'), a: t('tutorial_a_transfer'), img: TUTORIAL_IMAGES.transfer },
                      { key: 'settings', q: t('tutorial_q_settings'), a: t('tutorial_a_settings'), img: TUTORIAL_IMAGES.settings },
                      { key: 'adminmessages', q: t('tutorial_q_adminmessages'), a: t('tutorial_a_adminmessages'), img: TUTORIAL_IMAGES.adminmessages },
                    ].map(section => (
                      <div key={section.key} className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                        <button
                          onClick={() => setExpandedTutorialSection(expandedTutorialSection === section.key ? null : section.key)}
                          className="w-full flex items-center justify-between gap-3 p-4 text-right hover:bg-zinc-900/60 transition-all"
                        >
                          <span className="text-sm font-bold text-zinc-200">{section.q}</span>
                          <span className={`text-purple-400 transition-transform ${expandedTutorialSection === section.key ? 'rotate-180' : ''}`}>▾</span>
                        </button>
                        {expandedTutorialSection === section.key && (
                          <div className="px-4 pb-4 space-y-3">
                            <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">{section.a}</p>
                            {/* This image only shows up once the matching file actually
                                exists in /public/tutorial/ — until then it silently hides. */}
                            <img
                              src={section.img}
                              alt=""
                              onError={(e) => { e.target.style.display = 'none'; }}
                              className="w-full rounded-xl border border-zinc-800"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'creator-contacts' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-purple-400 mb-2">{t('creator_contacts_title')}</h2>
                  <p className="text-xs text-zinc-500 mb-6">{t('creator_contacts_subtitle')}</p>
                  <div className="space-y-3">
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs font-bold text-zinc-400">{t('contact_phone_whatsapp_label')}</span>
                      <bdi dir="ltr" className="text-sm font-black text-emerald-400">0770 141 0918</bdi>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs font-bold text-zinc-400">{t('contact_email_label')}</span>
                      <bdi dir="ltr" className="text-sm font-black text-sky-400">msilaptop100@gmail.com</bdi>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs font-bold text-zinc-400">{t('contact_facebook_label')}</span>
                      <bdi dir="ltr" className="text-sm font-black text-purple-300">@MhamaddFarhadd (Mhamad Farhad)</bdi>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
                      <span className="text-xs font-bold text-zinc-400">{t('contact_telegram_label')}</span>
                      <bdi dir="ltr" className="text-sm font-black text-sky-300">@mhamad_farhad</bdi>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'admin-messages' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                  <h2 className="text-xl font-black text-purple-400 mb-6">{t('admin_messages_title')}</h2>
                  <div className="space-y-3">
                    {myAdminConversations.length === 0 ? (
                      <p className="text-xs text-zinc-500 text-center py-8">{t('no_messages')}</p>
                    ) : (
                      myAdminConversations.map(conv => (
                        <div key={conv.id} className="w-full flex items-center gap-2">
                          <button
                            onClick={() => { setAdminChatConversationId(conv.id); setAdminChatTitle(conv.title || (conv.is_group ? t('group_label') : t('message_label'))); setShowAdminChatModal(true); }}
                            className="flex-1 text-right bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between"
                          >
                            <span className="text-sm font-bold text-zinc-200">{conv.is_group ? '👥 ' : '💬 '}{conv.title || t('admin_fallback_label')}</span>
                            <span className="text-[10px] text-zinc-500">{conv.created_at ? new Date(conv.created_at).toLocaleString() : ''}</span>
                          </button>
                          {isUserAdmin && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteAdminConversation(conv.id); }}
                              title={t('delete_for_everyone_title')}
                              className="bg-red-950/60 hover:bg-red-900/40 text-red-400 border border-red-900 text-xs font-bold px-3 py-2 rounded-xl flex-shrink-0"
                            >🗑️</button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* ==================== ✏️ MODAL: EDIT POSTED LISTING ==================== */}
      {editingPost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleUpdatePost} className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 space-y-4 my-8">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-black text-purple-400">{t('edit_post_title')}</h3>
              <button type="button" onClick={() => setEditingPost(null)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">{t('account_title_label')}</label>
              <input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
            </div>

            <div className={`grid ${editingPost?.game === 'rainbow6' ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1">{t('sale_price_label')}</label>
                <input type="number" required min="1000" step="1000" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
              </div>
              {editingPost?.game !== 'rainbow6' && (
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1">{t('total_skins_label')}</label>
                  <input type="number" required value={editSkins} onChange={(e) => setEditSkins(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-xs text-white" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1">{t('post_description_label')}</label>
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-xs text-white h-16 resize-none" />
            </div>

            <div className="p-4 bg-zinc-950 border border-purple-900/40 rounded-xl space-y-2">
              <label className="block text-xs font-bold text-purple-400">{t('private_account_details_short')}</label>
              <textarea 
                required 
                value={editUnifiedDetails} 
                onChange={(e) => setEditUnifiedDetails(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-xs font-mono text-left text-white h-24"
                dir="ltr"
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded-xl text-xs font-bold">
              {isSubmitting ? t('saving_btn') : t('save_changes_btn')}
            </button>
          </form>
        </div>
      )}

      {/* ==================== 📋 MODAL: TRANSACTION FUNDS ON HOLD COUNTER ==================== */}
      {showHoldModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-black text-amber-500">{t('held_funds_list_title')} 📋</h3>
              <button onClick={() => setShowHoldModal(false)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
      
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {/* Fixed filter line below to catch all held items */}
              {holdTransactions.filter(t => t.payment_status === 'on_hold' || !t.payment_status || t.payment_status === 'NULL').length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">{t('no_held_funds')}</p>
              ) : (
                holdTransactions.filter(t => t.payment_status === 'on_hold' || !t.payment_status || t.payment_status === 'NULL').map(trans => (
                  <div key={trans.id} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-purple-400">{trans.title || t('held_account_funds_fallback')}</p>
                      <p className="text-zinc-500 mt-0.5">{t('amount_label')} <span className="text-emerald-400">{Number(trans.price_paid || trans.price || 0).toLocaleString()} IQD</span></p>
                    </div>
                    <div className="text-left font-mono text-amber-500 font-bold bg-amber-950/30 px-3 py-1.5 rounded-lg border border-amber-900/40" dir="ltr">
                      ⏱️ <CountdownRow timestamp={trans.purchased_at} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== ❌ MODAL: ADMIN REJECT DEPOSIT/WITHDRAW REQUEST ==================== */}
      {rejectModalTarget && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-red-400">
                {rejectModalTarget.type === 'deposit' ? '❌ ڕەتکردنەوەی داواکاری زیادکردنی باڵانس' : '❌ ڕەتکردنەوەی داواکاری دەرهێنانی پارە'}
              </h3>
              <button onClick={() => { setRejectModalTarget(null); setRejectReason(''); }} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            <p className="text-xs text-zinc-500 mb-3">
              ئەم هۆکارە بۆ بەکارهێنەر دەنێردرێت، تکایە بە ڕوونی هۆکاری ڕەتکردنەوە بنووسە (بۆ نموونە: کۆدی کارت هەڵەیە، وێنەی پسوولە ڕوون نییە...).
            </p>
            <form onSubmit={handleRejectRequest} className="space-y-3">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
                rows={4}
                placeholder="هۆکاری ڕەتکردنەوە بنووسە..."
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm resize-none"
              />
              <button
                type="submit"
                disabled={rejectSubmitting || !rejectReason.trim()}
                className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                {rejectSubmitting ? 'ناردن...' : 'ڕەتکردنەوە و ناردنی هۆکار بۆ بەکارهێنەر'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 🚩 MODAL: REPORT A PROBLEM WITH A PURCHASE ==================== */}
      {reportingPurchase && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-red-400">{t('report_about_prefix')} {reportingPurchase.title}</h3>
              <button onClick={() => { setReportingPurchase(null); setReportDescription(''); setReportEvidenceFile(null); }} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            <p className="text-xs text-zinc-500 mb-3">
              {t('report_instructions')}
            </p>
            <form onSubmit={handleSubmitReport} className="space-y-3">
              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                required
                rows={5}
                placeholder={t('report_textarea_placeholder')}
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm resize-none"
              />
              <div>
                <label className="block text-[11px] font-bold text-zinc-400 mb-1">{t('evidence_image_label')}</label>
                <FileUploadBox
                  id="report-evidence-upload"
                  accept="image/*"
                  onChange={(e) => setReportEvidenceFile(e.target.files?.[0] || null)}
                  files={reportEvidenceFile ? [reportEvidenceFile] : null}
                  icon="📎"
                  label={t('click_add_screenshot_optional')}
                />
              </div>
              <button
                type="submit"
                disabled={reportSubmitting || !reportDescription.trim()}
                className="w-full bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                {reportEvidenceUploading ? t('uploading_image_ellipsis') : (reportSubmitting ? t('sending_ellipsis') : t('send_report_to_admin_btn'))}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ⭐ MODAL: LEAVE A REVIEW ==================== */}
      {reviewingPurchase && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-amber-400">{t('review_of_prefix')} {reviewingPurchase.title}</h3>
              <button onClick={() => setReviewingPurchase(null)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewRating(n)}
                    className={`text-3xl transition-transform hover:scale-110 ${n <= reviewRating ? 'text-amber-400' : 'text-zinc-700'}`}
                  >★</button>
                ))}
              </div>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={4}
                placeholder={t('review_comment_placeholder')}
                className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm resize-none"
              />
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                {reviewSubmitting ? t('sending_ellipsis') : t('submit_review_btn')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 👤 MODAL: PUBLIC PROFILE ==================== */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 my-8">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-purple-400">{t('user_profile_title')}</h3>
              <button onClick={() => setShowProfileModal(false)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            {profileModalLoading ? (
              <p className="text-xs text-zinc-500 text-center py-8">{t('loading_ellipsis')}</p>
            ) : !viewingProfile ? (
              <p className="text-xs text-zinc-500 text-center py-8">{t('profile_not_found')}</p>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar url={viewingProfile.avatar_url} fallbackText={viewingProfile.username} sizeClass="w-14 h-14" />
                  <div>
                    <UsernameBadge username={viewingProfile.username} email={null} />
                    <OnlineDot online={onlineUserIds.has(viewingProfile.id)} lastSeenAt={viewingProfile.last_seen_at} showLabel />
                    <p className="text-[10px] text-zinc-500 mt-0.5">📅 {t('joined_on_prefix')} {viewingProfile.created_at ? new Date(viewingProfile.created_at).toLocaleDateString() : '—'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    <p className="text-lg font-black text-amber-400">★{Number(viewingProfile.avg_rating || 0).toFixed(1)}</p>
                    <p className="text-[10px] text-zinc-500">{viewingProfile.review_count} {t('reviews_word')}</p>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    <p className="text-lg font-black text-emerald-400">{viewingProfile.positive_review_count}</p>
                    <p className="text-[10px] text-zinc-500">{t('positive_rating_label')}</p>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    <p className="text-lg font-black text-zinc-400">{Math.max((viewingProfile.review_count || 0) - (viewingProfile.positive_review_count || 0) - (viewingProfile.negative_review_count || 0), 0)}</p>
                    <p className="text-[10px] text-zinc-500">{t('neutral_rating_label')}</p>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    <p className="text-lg font-black text-red-400">{viewingProfile.negative_review_count}</p>
                    <p className="text-[10px] text-zinc-500">{t('negative_rating_label')}</p>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                    <p className="text-lg font-black text-purple-400">{viewingProfile.accounts_sold_count}</p>
                    <p className="text-[10px] text-zinc-500">{t('accounts_sold_label')}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-400 mb-2">{t('reviews_section_title')}</h4>
                  {viewingProfileReviews.length === 0 ? (
                    <p className="text-xs text-zinc-500 text-center py-4">{t('no_reviews_yet')}</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {viewingProfileReviews.map(r => (
                        <div key={r.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3">
                          <div className="flex justify-between items-center">
                            <span className="text-amber-400 text-xs font-bold">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                            <span className="text-[10px] text-zinc-500">{new Date(r.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-0.5">{t('by_prefix')} {r.buyer_username || t('a_buyer_fallback')}</p>
                          {r.comment && <p className="text-xs text-zinc-300 mt-1">{r.comment}</p>}
                          {r.is_automatic && (
                            <p className="text-[10px] text-zinc-600 mt-1 italic">{t('auto_review_notice')}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 👑 MODAL: WHO FAVORITED MY LISTING (send an offer) ==================== */}
      {showListingFavoritesModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 my-8">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-pink-400">{t('listing_favoriters_title')}</h3>
              <button onClick={() => setShowListingFavoritesModal(false)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            {listingFavoritesList.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-8">{t('no_one_favorited_yet')}</p>
            ) : (
              <div className="space-y-3">
                {listingFavoritesList.map(f => {
                  const alreadyOffered = listingOfferedBuyerIds.has(f.user_id);
                  return (
                    <div key={f.user_id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar url={f.buyer_avatar_url} fallbackText={f.buyer_username} sizeClass="w-6 h-6" />
                          <UsernameBadge username={f.buyer_username} email={null} onClick={() => openProfileModal(f.user_id)} />
                        </div>
                        <span className="text-[10px] text-zinc-500">{new Date(f.created_at).toLocaleDateString()}</span>
                      </div>
                      {f.note && (
                        <p className="text-[11px] text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg p-2">💬 "{f.note}"</p>
                      )}
                      {alreadyOffered ? (
                        <p className="text-[11px] text-emerald-400 font-bold">{t('already_sent_special_offer')}</p>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            step="1000"
                            min="1000"
                            placeholder={t('special_price_placeholder')}
                            value={offerAmountByBuyer[f.user_id] || ''}
                            onChange={(e) => setOfferAmountByBuyer(prev => ({ ...prev, [f.user_id]: e.target.value }))}
                            className="flex-1 bg-zinc-900 border border-zinc-800 p-2 rounded-lg text-xs"
                          />
                          <button
                            onClick={() => handleSendOffer(f.user_id)}
                            disabled={sendingOfferToBuyerId === f.user_id}
                            className="bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold px-3 py-2 rounded-lg"
                          >
                            {sendingOfferToBuyerId === f.user_id ? '...' : t('send_offer_btn')}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== ❤️ MODAL: ADD TO FAVORITES (optional note) ==================== */}
      {showFavoriteNoteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-md rounded-3xl p-6">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-4">
              <h3 className="text-lg font-black text-pink-400">{t('add_to_favorites_title')}</h3>
              <button onClick={() => setShowFavoriteNoteModal(false)} className="text-zinc-500 hover:text-white font-bold text-lg">✕</button>
            </div>
            <p className="text-xs text-zinc-400 mb-3">{favoriteNoteTitle}</p>
            <p className="text-[11px] text-zinc-500 mb-2">{t('favorite_note_hint')}</p>
            <textarea
              value={favoriteNoteText}
              onChange={(e) => setFavoriteNoteText(e.target.value)}
              rows={3}
              placeholder={t('note_optional_placeholder')}
              className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-sm resize-none mb-4"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={confirmAddFavorite}
                disabled={favoriteNoteSubmitting}
                className="bg-pink-700 hover:bg-pink-600 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-sm"
              >
                {favoriteNoteSubmitting ? '...' : t('add_heart_btn')}
              </button>
              <button
                onClick={() => { setFavoriteNoteText(''); confirmAddFavorite(); }}
                disabled={favoriteNoteSubmitting}
                className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-300 font-bold py-2.5 rounded-xl text-sm"
              >
                {t('without_note_btn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 👑 MODAL: ADMIN DIRECT/GROUP MESSAGING ==================== */}
      {showAdminChatModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 flex flex-col h-[70vh]">
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3 mb-3">
              <h3 className="text-lg font-black text-purple-400">📩 {adminChatTitle || t('message_label')}</h3>
              <div className="flex items-center gap-3">
                {isUserAdmin && adminChatConversationId && (
                  <button
                    onClick={() => handleDeleteAdminConversation(adminChatConversationId)}
                    title={t('delete_for_everyone_title')}
                    className="text-red-400 hover:text-red-300 font-bold text-xs bg-red-950/40 border border-red-900 px-2.5 py-1 rounded-lg"
                  >🗑️ {t('delete_word')}</button>
                )}
                <button
                  onClick={() => { setShowAdminChatModal(false); setAdminChatConversationId(null); setAdminChatMessages([]); }}
                  className="text-zinc-500 hover:text-white font-bold text-lg"
                >✕</button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {adminChatMessages.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-8">{t('no_messages_send_first')}</p>
              ) : (
                adminChatMessages.map(msg => {
                  const isMe = msg.sender_id === session.user.id;
                  return (
                    <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                      <Avatar url={msg.sender_avatar_url} fallbackText={msg.sender_username} sizeClass="w-6 h-6" />
                      <div className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}>
                        <span className="text-[9px] text-zinc-500 mb-0.5"><UsernameBadge username={msg.sender_username || 'user'} email={msg.sender_email} /></span>
                        <div className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-wrap ${isMe ? 'bg-purple-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-100 rounded-bl-none'}`}>
                          {msg.message_text}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={adminChatEndRef} />
            </div>

            <form onSubmit={handleSendAdminChatMessage} className="flex gap-2 pt-3 border-t border-zinc-800 mt-3">
              <input
                type="text"
                value={newAdminChatMessage}
                onChange={(e) => setNewAdminChatMessage(e.target.value)}
                placeholder={t('message_input_placeholder')}
                className="flex-1 bg-zinc-950 border border-zinc-800 p-2.5 rounded-xl text-sm"
              />
              <button type="submit" className="bg-purple-600 hover:bg-purple-500 px-4 rounded-xl text-xs font-bold">{t('send_word')}</button>
            </form>
          </div>
        </div>
      )}
      {/* ==================== 🔎 MODAL: PRODUCT SPECIFICS VIEW AND CHAT INTEGRATIONS ==================== */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4" style={{ overflow: 'hidden' }}>
          <div className="bg-[#0d0d14] border border-purple-800/30 shadow-[0_0_60px_-15px_rgba(147,51,234,0.4)] w-full max-w-5xl rounded-3xl grid grid-cols-1 md:grid-cols-2" style={{ height: '90vh', maxHeight: '90vh', overflow: 'hidden' }}>
            
            {/* Left Column Content Overview Panel */}
            <div className="p-6 space-y-4 border-b md:border-b-0 md:border-l border-zinc-800" style={{ overflowY: 'auto', minHeight: 0, maxHeight: '90vh' }}>
<div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-black text-purple-400">{selectedProduct.title}</h3>
                    <span className="font-hud text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-700/40">
                      {(GAMES[selectedProduct.game || 'fortnite'] || GAMES.fortnite).emoji} {(GAMES[selectedProduct.game || 'fortnite'] || GAMES.fortnite).label}
                    </span>
                  </div>
                  {selectedProduct.seller_username && (
                    <div className="text-[11px] text-zinc-500 mt-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Avatar url={selectedProduct.seller_avatar_url} fallbackText={selectedProduct.seller_username} sizeClass="w-5 h-5" onClick={() => openProfileModal(selectedProduct.seller_id)} />
                        {t('seller_label')} <UsernameBadge username={selectedProduct.seller_username} email={selectedProduct.seller_email} avgRating={selectedProduct.seller_avg_rating} reviewCount={selectedProduct.seller_review_count} onClick={() => openProfileModal(selectedProduct.seller_id)} />
                      </div>
                      <OnlineDot online={onlineUserIds.has(selectedProduct.seller_id)} lastSeenAt={selectedProduct.seller_last_seen_at} showLabel />
                    </div>
                  )}
                  {selectedProduct.seller_id === session.user.id && selectedProduct.status === 'available' && (
                    <button onClick={() => openListingFavorites(selectedProduct.id)} className="mt-2 text-[11px] font-bold text-pink-400 bg-pink-950/30 border border-pink-900 px-2.5 py-1 rounded-lg">
                      {t('view_who_favorited')}
                    </button>
                  )}
                  {selectedProduct.seller_id !== session.user.id && selectedProduct.status === 'available' && (
                    <button onClick={() => toggleFavorite(selectedProduct.id, selectedProduct.title)} className="mt-2 text-[11px] font-bold text-pink-400 bg-pink-950/30 border border-pink-900 px-2.5 py-1 rounded-lg">
                      {myFavoriteAccountIds.has(selectedProduct.id) ? `❤️ ${t('remove_from_favorites')}` : `🤍 ${t('add_to_favorites')}`}
                    </button>
                  )}
                </div>
                <button onClick={() => { setSelectedProduct(null); setLightboxIndex(null); }} className="text-zinc-500 hover:text-white font-bold text-xl">✕</button>
              </div>

              {selectedProduct.game !== 'rainbow6' && (
                selectedProduct.image_urls && selectedProduct.image_urls.length > 0 ? (
                  <div dir="ltr" className="grid grid-cols-3 gap-2">
                    {selectedProduct.image_urls.map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt="Showcase attachment display" 
                        onClick={() => setLightboxIndex(idx)}
                        className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-zinc-800" 
                      />
                    ))}
                  </div>
                ) : selectedProduct.image_url ? (
                  <a href={selectedProduct.image_url} target="_blank" rel="noopener noreferrer">
                    <img 
                      src={selectedProduct.image_url} 
                      alt="Showcase graphic presentation" 
                      className="w-full rounded-xl max-h-64 object-cover cursor-pointer hover:opacity-80 transition-opacity" 
                    />
                  </a>
                ) : null
              )}

              <div className="bg-zinc-950 p-4 rounded-xl space-y-2">
                <span className="text-xs text-zinc-500 font-bold block">{t('account_description_label')}</span>
                <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">{selectedProduct.description || t('no_description_for_post')}</p>
              </div>

              {selectedProduct.game === 'rainbow6' && (selectedProduct.inventory_check_link || selectedProduct.inventory_image_url) && (
                <div className="bg-emerald-950/20 border border-emerald-900/50 p-4 rounded-xl space-y-3">
                  <span className="text-xs text-emerald-400 font-bold block">{t('account_verification_label')}</span>
                  {selectedProduct.inventory_check_link && (
                    <a
                      href={selectedProduct.inventory_check_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-600 px-4 py-2 rounded-xl"
                    >
                      {t('view_check_at')} {SIEGE_CHECK_DOMAIN} ↗
                    </a>
                  )}
                  {selectedProduct.inventory_image_url && (
                    <a href={selectedProduct.inventory_image_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                      <img
                        src={selectedProduct.inventory_image_url}
                        alt="Inventory verification"
                        className="w-20 h-20 object-cover rounded-lg cursor-pointer border border-emerald-900/50 bg-black hover:opacity-90 transition-opacity flex-shrink-0"
                      />
                      <span className="text-[11px] text-emerald-400 underline">{t('view_full_inventory_image')}</span>
                    </a>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <div>
                  <span className="text-[10px] text-zinc-500 block">{t('requested_price_label')}</span>
                  {myOffersMap[selectedProduct.id] != null ? (
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-zinc-500 text-xs line-through">{Number(selectedProduct.price).toLocaleString()} IQD</span>
                      <span className="text-emerald-400 font-black text-xl">{Number(myOffersMap[selectedProduct.id]).toLocaleString()} IQD</span>
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">{t('special_price_badge')}</span>
                    </div>
                  ) : (
                    <span className="text-emerald-400 font-black text-xl">{Number(selectedProduct.price || selectedProduct.price_paid || 0).toLocaleString()} IQD</span>
                  )}
                </div>
                {selectedProduct.status === 'available' && selectedProduct.seller_id !== session.user.id && (
                  <button onClick={() => handleBuyAccount(selectedProduct.id)} className="relative bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-[0_0_20px_-2px_rgba(52,211,153,0.6)] hover:shadow-[0_0_28px_-2px_rgba(52,211,153,0.85)] transition-all hover:-translate-y-0.5">{t('buy_now')}</button>
                )}
              </div>
            </div>

            {/* Right Column Core Messaging System Panels */}
            <div className="p-6 flex flex-col justify-between bg-zinc-950" style={{ maxHeight: '90vh', minHeight: 0, overflow: 'hidden' }}>
              <div className="border-b border-zinc-800 pb-3">
                <h4 className="text-sm font-bold text-zinc-200 flex items-center gap-2">{t('protected_chat_title')}</h4>
                <span className="text-[10px] text-zinc-500">{t('protected_chat_subtitle')}</span>
              </div>

{selectedProduct.seller_id === session.user.id && !chatBuyerId ? (
                <div className="flex-1 overflow-y-auto py-4 space-y-2">
                  {chatThreads.length === 0 ? (
                    <p className="text-[11px] text-zinc-600 text-center py-8">{t('no_buyer_messages_yet')}</p>
                  ) : (
                    chatThreads.map(t2 => (
                      <button 
                        key={t2.buyer_id} 
                        onClick={() => setChatBuyerId(t2.buyer_id)} 
                        className="w-full text-right bg-zinc-900 hover:bg-zinc-800 p-3 rounded-xl flex items-center gap-2"
                      >
                        <Avatar url={t2.sender_avatar_url} fallbackText={t2.sender_username || t2.sender_email} sizeClass="w-8 h-8" />
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold text-purple-400 block"><UsernameBadge username={t2.sender_username || t2.sender_email?.split('@')[0] || t('buyer_fallback_name')} email={t2.sender_email} /></span>
                          <span className="text-[11px] text-zinc-500 block line-clamp-1">{t2.message_text}</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                <>
                  {selectedProduct.seller_id === session.user.id && (
                    <button onClick={() => setChatBuyerId(null)} className="text-[11px] text-purple-400 hover:text-purple-300 mt-2 text-right">{t('back_to_buyer_list')}</button>
                  )}
                  <div className="flex-1 overflow-y-auto py-4 space-y-3 my-2 pr-1 pl-3 text-xs">
                    {chatMessages.length === 0 ? (
                      <p className="text-[11px] text-zinc-600 text-center py-8">{t('no_messages_yet')}</p>
                    ) : (
                      chatMessages.map(msg => {
                        const isMe = msg.sender_id === session.user.id;
                        return (
                          <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'flex-row' : 'flex-row-reverse'}`}>
                            <Avatar url={msg.sender_avatar_url} fallbackText={msg.sender_username || msg.sender_email} sizeClass="w-6 h-6" />
                            <div className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}>
                              <span className="text-[9px] text-zinc-500 mb-0.5"><UsernameBadge username={msg.sender_username || (msg.sender_email ? msg.sender_email.split('@')[0] : "user")} email={msg.sender_email} /></span>
                              <div className={`p-3 rounded-2xl max-w-[85%] whitespace-pre-wrap ${isMe ? 'bg-purple-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-100 rounded-bl-none'}`}>
                                {msg.message_text}
                              </div>
                              {isMe && (
                                <span className={`text-[10px] mt-0.5 ${msg.is_seen ? 'text-sky-400' : 'text-zinc-600'}`}>
                                  {msg.is_seen ? t('msg_seen') : t('msg_sent')}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-2 border-t border-zinc-800">
                    <input 
                      type="text" 
                      value={newChatMessage}
                      onChange={(e) => setNewChatMessage(e.target.value)}
                      placeholder={t('message_input_placeholder')} 
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-purple-500" 
                    />
                    <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-xs px-4 py-2 rounded-xl font-bold">{t('send_btn')}</button>
                  </form>
                </>
              )}
            </div>

          </div>
        </div>
      )}

      {/* ==================== 🖼️ MODAL: FULLSCREEN IMAGE LIGHTBOX ==================== */}
      {lightboxIndex !== null && selectedProduct?.image_urls && selectedProduct.image_urls.length > 0 && (
        <div 
          className="fixed inset-0 bg-black/95 z-[60] flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button 
            onClick={() => setLightboxIndex(null)} 
            className="absolute top-4 right-4 text-white text-2xl font-bold hover:text-zinc-400 z-10"
          >
            ✕
          </button>

          {selectedProduct.image_urls.length > 1 && (
            <button
              dir="ltr"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + selectedProduct.image_urls.length) % selectedProduct.image_urls.length); }}
              className="absolute left-4 text-white text-3xl font-bold hover:text-purple-400 bg-zinc-900/60 hover:bg-zinc-900 w-12 h-12 rounded-full flex items-center justify-center"
            >
              ‹
            </button>
          )}

          <img 
            src={selectedProduct.image_urls[lightboxIndex]} 
            alt="Fullscreen showcase"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
          />
          {selectedProduct.image_urls.map((src, i) => i === lightboxIndex ? null : (
            <img key={src} src={src} alt="" className="hidden" loading="eager" />
          ))}

          {selectedProduct.image_urls.length > 1 && (
            <button
              dir="ltr"
              onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % selectedProduct.image_urls.length); }}
              className="absolute right-4 text-white text-3xl font-bold hover:text-purple-400 bg-zinc-900/60 hover:bg-zinc-900 w-12 h-12 rounded-full flex items-center justify-center"
            >
              ›
            </button>
          )}

          {selectedProduct.image_urls.length > 1 && (
            <div className="absolute bottom-6 text-white text-xs bg-zinc-900/70 px-3 py-1 rounded-full">
              {lightboxIndex + 1} / {selectedProduct.image_urls.length}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
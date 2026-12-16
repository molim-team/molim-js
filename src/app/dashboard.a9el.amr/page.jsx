'use client';
import { useState } from 'react';
import CustomSelect from '@/components/ui/CustomSelect';

export default function Dashboard() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cert_type: 'شهادة تطوع',
    certificateText: '',
    nameEn: '',
    certificateTextEn: '',
    cert_typeEn: 'Volunteer Certificate',
    certTypeKey: '',
  });
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // ─── ربط نوع الشهادة العربي بالإنجليزي المقابل ───────────────────────────
  const certTypeMap = {
    'شهادة تطوع': 'Volunteer Certificate',
    'شهادة خبرة': 'Experience Certificate',
    'شهادة مشاركة': 'Participation Certificate',
    'شهادة متطوع الشهر': 'Volunteer of the Month Certificate',
    'شهادة إداري الشهر': 'Manager of the Month Certificate',
  };

  const handleCertTypeChange = (value) => {
    if (value === '__custom__') {
      setFormData({ ...formData, cert_type: '', cert_typeEn: '', certTypeKey: 'custom' });
    } else {
      setFormData({
        ...formData,
        cert_type: value,
        cert_typeEn: certTypeMap[value] || 'Volunteer Certificate',
        certTypeKey: '',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/issue-certificate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`✅ نجاح! رقم الشهادة: ${data.certId}`);
        setFormData({
          name: '', email: '', cert_type: 'شهادة تطوع', certificateText: '',
          nameEn: '', certificateTextEn: '', cert_typeEn: 'Volunteer Certificate', certTypeKey: '',
        });
        setToken('');
      } else {
        setMessage(`❌ خطأ: ${data.error}`);
      }
    } catch (err) {
      setMessage('❌ حدث خطأ في الاتصال بالسيرفر.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    fontSize: '15px',
    fontFamily: 'inherit',
    direction: 'rtl',
    width: '100%',
    boxSizing: 'border-box',
  };

  const isCustom = formData.certTypeKey === 'custom';

  return (
    <div style={{
      maxWidth: '640px', margin: '50px auto', padding: '32px',
      fontFamily: "'Cairo', 'Segoe UI', sans-serif", direction: 'rtl',
      backgroundColor: '#fff', borderRadius: '12px',
      boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
    }}>
      <h2 style={{ marginBottom: '24px', fontSize: '20px', color: '#1a1a1a' }}>
        🎓 لوحة تحكم إصدار شهادات فريق مُلم
      </h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* التوكن */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>
            🔑 توكن الدخول
          </label>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            style={{ ...inputStyle, direction: 'ltr' }}
          />
        </div>

        {/* نوع الشهادة */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>نوع الشهادة</label>
          <CustomSelect
            value={isCustom ? '__custom__' : formData.cert_type}
            onChange={handleCertTypeChange}
            searchable={false}
            ariaLabel="نوع الشهادة"
            options={[
              { value: 'شهادة تطوع', label: 'شهادة تطوع' },
              { value: 'شهادة خبرة', label: 'شهادة خبرة' },
              { value: 'شهادة مشاركة', label: 'شهادة مشاركة' },
              { value: 'شهادة متطوع الشهر', label: 'شهادة متطوع الشهر' },
              { value: 'شهادة إداري الشهر', label: 'شهادة إداري الشهر' },
              { value: '__custom__', label: '(عنوان حر)' },
            ]}
          />
        </div>

        {/* حقول العنوان الحر عند اختيار النوع المخصص */}
        {isCustom && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>عنوان الشهادة (عربي)</label>
              <input
                type="text"
                value={formData.cert_type}
                onChange={(e) => setFormData({ ...formData, cert_type: e.target.value })}
                required
                maxLength={100}
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>Certificate Title (English)</label>
              <input
                type="text"
                placeholder="e.g. Achievement Certificate"
                value={formData.cert_typeEn}
                onChange={(e) => setFormData({ ...formData, cert_typeEn: e.target.value })}
                required
                maxLength={100}
                style={{ ...inputStyle, direction: 'ltr' }}
              />
            </div>
          </>
        )}

        {/* الاسم */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>اسم المتطوع الثلاثي</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            maxLength={100}
            style={inputStyle}
          />
        </div>

        {/* البريد */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>البريد الإلكتروني</label>
          <input
            type="email"
            placeholder="example@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            style={{ ...inputStyle, direction: 'ltr', textAlign: 'right' }}
          />
        </div>

        {/* نص الشهادة */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>نص الشهادة الكامل</label>
          <p style={{ fontSize: '12px', color: '#888', margin: '0 0 4px 0' }}>
            اكتب النص كاملاً بما في ذلك القسم وعدد الساعات.
          </p>
          <textarea
            value={formData.certificateText}
            onChange={(e) => setFormData({ ...formData, certificateText: e.target.value })}
            required
            maxLength={1000}
            rows={5}
            style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.7', minHeight: '120px' }}
          />
        </div>

        {/* الاسم بالإنجليزي */}
<div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
  <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>
    Full Name (English)
  </label>
  <input
    type="text"
    value={formData.nameEn}
    onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
    required
    maxLength={100}
    style={{ ...inputStyle, direction: 'ltr' }}
  />
</div>

{/* cert_type بالإنجليزي — يظهر فقط عند الأنواع الجاهزة */}
{!isCustom && (
<div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
  <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>
    Certificate Type (English)
  </label>
  <CustomSelect
    value={formData.cert_typeEn}
    onChange={(val) => setFormData({ ...formData, cert_typeEn: val })}
    searchable={false}
    ariaLabel="Certificate Type (English)"
    options={[
      { value: 'Volunteer Certificate', label: 'Volunteer Certificate' },
      { value: 'Experience Certificate', label: 'Experience Certificate' },
      { value: 'Participation Certificate', label: 'Participation Certificate' },
      { value: 'Volunteer of the Month Certificate', label: 'Volunteer of the Month Certificate' },
      { value: 'Manager of the Month Certificate', label: 'Manager of the Month Certificate' },
    ]}
  />
</div>
)}

{/* نص الشهادة بالإنجليزي */}
<div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
  <label style={{ fontWeight: '600', fontSize: '14px', color: '#333' }}>
    Certificate Text (English)
  </label>
  <textarea
    value={formData.certificateTextEn}
    onChange={(e) => setFormData({ ...formData, certificateTextEn: e.target.value })}
    required
    maxLength={1000}
    rows={5}
    style={{ ...inputStyle, direction: 'ltr', resize: 'vertical', minHeight: '120px' }}
  />
</div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '12px', backgroundColor: loading ? '#aaa' : '#ff4500',
            color: 'white', border: 'none', borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '15px', fontWeight: '600', marginTop: '4px',
          }}
        >
          {loading ? '⏳ جاري إصدار وإرسال الشهادة...' : 'إصدار الشهادة وإرسالها فوراً'}
        </button>
      </form>

      {message && (
        <p style={{
          marginTop: '20px', fontWeight: 'bold', fontSize: '15px',
          color: message.startsWith('✅') ? '#1a7a3c' : '#ff4500',
          padding: '12px',
          backgroundColor: message.startsWith('✅') ? '#eafaf1' : '#fdf0ef',
          borderRadius: '8px',
        }}>
          {message}
        </p>
      )}
    </div>
  );
}
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './BasicDetailsPage.css'

// All 28 states + 8 UTs with major cities
const INDIA_LOCATIONS = [
  { state: 'Andhra Pradesh',        cities: ['Visakhapatnam','Vijayawada','Guntur','Nellore','Kurnool','Rajamahendravaram','Kakinada','Tirupati','Eluru','Kadapa'] },
  { state: 'Arunachal Pradesh',     cities: ['Itanagar','Naharlagun','Pasighat','Tawang'] },
  { state: 'Assam',                 cities: ['Guwahati','Silchar','Dibrugarh','Jorhat','Tezpur','Nagaon','Tinsukia'] },
  { state: 'Bihar',                 cities: ['Patna','Gaya','Bhagalpur','Muzaffarpur','Purnia','Darbhanga','Bihar Sharif','Arrah'] },
  { state: 'Chhattisgarh',          cities: ['Raipur','Bhilai','Bilaspur','Korba','Durg','Rajnandgaon','Jagdalpur'] },
  { state: 'Goa',                   cities: ['Panaji','Margao','Vasco da Gama','Mapusa','Ponda'] },
  { state: 'Gujarat',               cities: ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar','Jamnagar','Gandhinagar','Anand','Mehsana'] },
  { state: 'Haryana',               cities: ['Faridabad','Gurugram','Panipat','Ambala','Yamunanagar','Rohtak','Hisar','Karnal','Sonipat'] },
  { state: 'Himachal Pradesh',      cities: ['Shimla','Dharamshala','Manali','Solan','Mandi','Hamirpur','Kullu'] },
  { state: 'Jharkhand',             cities: ['Ranchi','Jamshedpur','Dhanbad','Bokaro','Deoghar','Phusro','Hazaribagh'] },
  { state: 'Karnataka',             cities: ['Bangalore','Mysore','Hubli','Mangalore','Belgaum','Gulbarga','Davangere','Bellary','Bijapur','Shimoga','Tumkur','Udupi'] },
  { state: 'Kerala',                cities: ['Thiruvananthapuram','Kochi','Kozhikode','Thrissur','Kollam','Palakkad','Alappuzha','Kannur','Kottayam','Malappuram'] },
  { state: 'Madhya Pradesh',        cities: ['Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Sagar','Dewas','Satna','Ratlam','Rewa'] },
  { state: 'Maharashtra',           cities: ['Mumbai','Pune','Nagpur','Nashik','Aurangabad','Solapur','Thane','Kolhapur','Navi Mumbai','Amravati','Latur','Akola'] },
  { state: 'Manipur',               cities: ['Imphal','Thoubal','Bishnupur','Churachandpur'] },
  { state: 'Meghalaya',             cities: ['Shillong','Tura','Jowai','Nongstoin'] },
  { state: 'Mizoram',               cities: ['Aizawl','Lunglei','Saiha','Champhai'] },
  { state: 'Nagaland',              cities: ['Kohima','Dimapur','Mokokchung','Tuensang'] },
  { state: 'Odisha',                cities: ['Bhubaneswar','Cuttack','Berhampur','Sambalpur','Rourkela','Puri','Brahmapur','Balasore'] },
  { state: 'Punjab',                cities: ['Ludhiana','Amritsar','Jalandhar','Patiala','Bathinda','Mohali','Pathankot','Hoshiarpur'] },
  { state: 'Rajasthan',             cities: ['Jaipur','Jodhpur','Kota','Bikaner','Ajmer','Udaipur','Bhilwara','Alwar','Bharatpur'] },
  { state: 'Sikkim',                cities: ['Gangtok','Namchi','Gyalshing','Mangan'] },
  { state: 'Tamil Nadu',            cities: ['Chennai','Coimbatore','Madurai','Salem','Tiruchirappalli','Tiruppur','Vellore','Erode','Thoothukudi','Ambattur','Tirunelveli'] },
  { state: 'Telangana',             cities: ['Hyderabad','Warangal','Nizamabad','Karimnagar','Khammam','Ramagundam','Mahbubnagar','Secunderabad'] },
  { state: 'Tripura',               cities: ['Agartala','Dharmanagar','Udaipur','Kailashahar','Belonia'] },
  { state: 'Uttar Pradesh',         cities: ['Lucknow','Kanpur','Ghaziabad','Agra','Meerut','Varanasi','Allahabad','Noida','Bareilly','Aligarh','Moradabad','Saharanpur'] },
  { state: 'Uttarakhand',           cities: ['Dehradun','Haridwar','Roorkee','Haldwani','Rudrapur','Kashipur','Rishikesh','Mussoorie'] },
  { state: 'West Bengal',           cities: ['Kolkata','Asansol','Siliguri','Durgapur','Bardhaman','Malda','Barasat','Kharagpur','Howrah'] },
  // Union Territories
  { state: 'Delhi (UT)',            cities: ['New Delhi','Dwarka','Rohini','Saket','Laxmi Nagar','Janakpuri','Karol Bagh','Connaught Place'] },
  { state: 'Chandigarh (UT)',       cities: ['Chandigarh','Mohali','Panchkula'] },
  { state: 'Puducherry (UT)',       cities: ['Puducherry','Karaikal','Mahe','Yanam'] },
  { state: 'Jammu & Kashmir (UT)',  cities: ['Srinagar','Jammu','Anantnag','Sopore','Baramulla','Udhampur'] },
  { state: 'Ladakh (UT)',           cities: ['Leh','Kargil'] },
  { state: 'Andaman & Nicobar (UT)',cities: ['Port Blair','Diglipur','Rangat'] },
  { state: 'Lakshadweep (UT)',      cities: ['Kavaratti','Agatti','Amini'] },
  { state: 'Dadra & Nagar Haveli and Daman & Diu (UT)', cities: ['Daman','Diu','Silvassa'] },
]

const GENDER_OPTIONS = ['Male', 'Female', 'Non-binary', 'Prefer not to say']

export default function BasicDetailsPage() {
  const { user, login, setPage } = useApp()

  const [editMode, setEditMode] = useState(!user?.detailsFilled)
  const [saved,    setSaved]    = useState(false)

  const [form, setForm] = useState({
    username:     user?.username     ?? '',
    fullName:     user?.name         ?? '',
    mobile:       user?.mobile       ?? '',
    gender:       user?.gender       ?? '',
    college:      user?.college      ?? '',
    currentState: user?.currentState ?? '',
    currentCity:  user?.currentCity  ?? '',
    hometownState:user?.hometownState?? '',
    hometown:     user?.hometown     ?? '',
  })
  const [errors, setErrors] = useState({})

  // Cities for the selected state
  const currentCities  = INDIA_LOCATIONS.find((l) => l.state === form.currentState)?.cities  ?? []
  const hometownCities = INDIA_LOCATIONS.find((l) => l.state === form.hometownState)?.cities ?? []

  function change(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: '' }))
  }

  function changeState(value) {
    // Reset city when state changes
    setForm((f) => ({ ...f, currentState: value, currentCity: '' }))
    setErrors((e) => ({ ...e, currentState: '', currentCity: '' }))
  }

  function changeHometownState(value) {
    setForm((f) => ({ ...f, hometownState: value, hometown: '' }))
  }

  function validate() {
    const e = {}
    if (!form.username.trim())   e.username     = 'Username is required'
    if (!form.fullName.trim())   e.fullName     = 'Full name is required'
    if (!form.mobile.trim())     e.mobile       = 'Mobile number is required'
    else if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/\s+/g, '')))
      e.mobile = 'Enter a valid 10-digit Indian mobile number'
    if (!form.gender)            e.gender       = 'Please select gender'
    if (!form.currentState)      e.currentState = 'Please select your state'
    if (!form.currentCity)       e.currentCity  = 'Please select your city'
    return e
  }

  function handleSave(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    login({ ...user, ...form, name: form.fullName, detailsFilled: true })
    setSaved(true)
    setEditMode(false)
    setTimeout(() => { setSaved(false); setPage('jobs') }, 1200)
  }

  function handleSkip() { setPage('jobs') }

  return (
    <div className="bd-page">
      <div className="bd-card">

        {/* Header */}
        <div className="bd-header">
          <div className="bd-avatar" aria-hidden="true">
            {(form.fullName || form.username || '?')[0].toUpperCase()}
          </div>
          <div>
            <h1 className="bd-title">
              {editMode ? (user?.detailsFilled ? 'Edit Your Details' : 'Complete Your Profile') : 'Your Basic Details'}
            </h1>
            <p className="bd-subtitle">
              {editMode
                ? 'Fill in your details so employers can find you faster'
                : 'Here is your profile information'}
            </p>
          </div>
        </div>

        {/* Steps indicator */}
        {!user?.detailsFilled && (
          <div className="bd-steps" aria-label="Setup progress">
            <div className="bd-step bd-step--done">1 Sign In ✓</div>
            <div className="bd-step-line" />
            <div className="bd-step bd-step--active">2 Basic Details</div>
            <div className="bd-step-line" />
            <div className="bd-step">3 Browse Jobs</div>
          </div>
        )}

        {/* Success toast */}
        {saved && (
          <div className="bd-toast" role="status" aria-live="polite">
            ✅ Details saved! Taking you to jobs…
          </div>
        )}

        {/* View mode */}
        {!editMode ? (
          <div className="bd-view">
            <div className="bd-view-grid">
              <ViewRow icon="👤" label="Username"     value={form.username} />
              <ViewRow icon="🏷️" label="Full Name"    value={form.fullName} />
              <ViewRow icon="📱" label="Mobile"       value={form.mobile} />
              <ViewRow icon="⚧"  label="Gender"       value={form.gender} />
              <ViewRow icon="🎓" label="College"       value={form.college || '—'} />
              <ViewRow icon="🗺️" label="State"         value={form.currentState} />
              <ViewRow icon="📍" label="Current City"  value={form.currentCity} />
              <ViewRow icon="🏡" label="Hometown"      value={form.hometown ? `${form.hometown}${form.hometownState ? `, ${form.hometownState}` : ''}` : '—'} />
            </div>
            <div className="bd-view-actions">
              <button className="bd-edit-btn" onClick={() => setEditMode(true)}>
                ✏️ Edit Details
              </button>
              <button className="bd-browse-btn" onClick={() => setPage('jobs')}>
                Browse Jobs →
              </button>
            </div>
          </div>
        ) : (
          /* Edit / Fill form */
          <form onSubmit={handleSave} noValidate className="bd-form">
            <div className="bd-form-grid">

              {/* Username */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-username">
                  Username <span className="bd-required">*</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">@</span>
                  <input id="bd-username" type="text" className={`bd-input ${errors.username ? 'bd-input--error' : ''}`}
                    placeholder="e.g. arjun_sharma" value={form.username}
                    onChange={(e) => change('username', e.target.value)} autoComplete="username" />
                </div>
                {errors.username && <span className="bd-error">{errors.username}</span>}
              </div>

              {/* Full Name */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-name">
                  Full Name <span className="bd-required">*</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">🏷️</span>
                  <input id="bd-name" type="text" className={`bd-input ${errors.fullName ? 'bd-input--error' : ''}`}
                    placeholder="e.g. Arjun Sharma" value={form.fullName}
                    onChange={(e) => change('fullName', e.target.value)} autoComplete="name" />
                </div>
                {errors.fullName && <span className="bd-error">{errors.fullName}</span>}
              </div>

              {/* Mobile */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-mobile">
                  Mobile Number <span className="bd-required">*</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-prefix" aria-hidden="true">+91</span>
                  <input id="bd-mobile" type="tel" className={`bd-input bd-input--prefixed ${errors.mobile ? 'bd-input--error' : ''}`}
                    placeholder="98765 43210" value={form.mobile} maxLength={10}
                    onChange={(e) => change('mobile', e.target.value.replace(/\D/g, ''))}
                    autoComplete="tel" />
                </div>
                {errors.mobile && <span className="bd-error">{errors.mobile}</span>}
              </div>

              {/* Gender */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-gender">
                  Gender <span className="bd-required">*</span>
                </label>
                <div className="bd-gender-group" role="group" aria-label="Select gender">
                  {GENDER_OPTIONS.map((g) => (
                    <label
                      key={g}
                      className={`bd-gender-chip ${form.gender === g ? 'bd-gender-chip--selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={form.gender === g}
                        onChange={() => change('gender', g)}
                        className="bd-radio-hidden"
                      />
                      {g}
                    </label>
                  ))}
                </div>
                {errors.gender && <span className="bd-error">{errors.gender}</span>}
              </div>

              {/* College */}
              <div className="bd-field bd-field--full">
                <label className="bd-label" htmlFor="bd-college">
                  College / University
                  <span className="bd-optional">(optional)</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">🎓</span>
                  <input id="bd-college" type="text" className="bd-input"
                    placeholder="e.g. IIT Bombay, VTU, Anna University"
                    value={form.college}
                    onChange={(e) => change('college', e.target.value)} />
                </div>
              </div>

              {/* Current State */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-state">
                  State <span className="bd-required">*</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">&#x1F5FA;</span>
                  <select
                    id="bd-state"
                    className={`bd-input bd-select ${errors.currentState ? 'bd-input--error' : ''}`}
                    value={form.currentState}
                    onChange={(e) => changeState(e.target.value)}
                  >
                    <option value="">Select state / UT</option>
                    {INDIA_LOCATIONS.map(({ state }) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
                {errors.currentState && <span className="bd-error">{errors.currentState}</span>}
              </div>

              {/* Current City — unlocks after state is chosen */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-city">
                  Current City <span className="bd-required">*</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">📍</span>
                  <select
                    id="bd-city"
                    className={`bd-input bd-select ${errors.currentCity ? 'bd-input--error' : ''}`}
                    value={form.currentCity}
                    onChange={(e) => change('currentCity', e.target.value)}
                    disabled={!form.currentState}
                  >
                    <option value="">
                      {form.currentState ? 'Select city' : '— Select state first —'}
                    </option>
                    {currentCities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                {errors.currentCity && <span className="bd-error">{errors.currentCity}</span>}
                {!form.currentState && (
                  <span className="bd-hint">👆 Pick a state first to see cities</span>
                )}
              </div>

              {/* Hometown State */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-hometown-state">
                  Hometown State
                  <span className="bd-optional">(optional)</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">🗺️</span>
                  <select
                    id="bd-hometown-state"
                    className="bd-input bd-select"
                    value={form.hometownState}
                    onChange={(e) => changeHometownState(e.target.value)}
                  >
                    <option value="">Select state / UT</option>
                    {INDIA_LOCATIONS.map(({ state }) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Hometown City */}
              <div className="bd-field">
                <label className="bd-label" htmlFor="bd-hometown">
                  Hometown City
                  <span className="bd-optional">(optional)</span>
                </label>
                <div className="bd-input-wrap">
                  <span className="bd-input-icon" aria-hidden="true">🏡</span>
                  <select
                    id="bd-hometown"
                    className="bd-input bd-select"
                    value={form.hometown}
                    onChange={(e) => change('hometown', e.target.value)}
                    disabled={!form.hometownState}
                  >
                    <option value="">
                      {form.hometownState ? 'Select city' : '— Select state first —'}
                    </option>
                    {hometownCities.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

            </div>

            {/* Actions */}
            <div className="bd-form-actions">
              {user?.detailsFilled ? (
                <button type="button" className="bd-cancel-btn"
                  onClick={() => { setEditMode(false) }}>
                  Cancel
                </button>
              ) : (
                <button type="button" className="bd-skip-btn" onClick={handleSkip}>
                  Skip for now
                </button>
              )}
              <button type="submit" className="bd-save-btn">
                💾 Save &amp; Continue
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

function ViewRow({ icon, label, value }) {
  return (
    <div className="vr-row">
      <span className="vr-icon" aria-hidden="true">{icon}</span>
      <div className="vr-content">
        <span className="vr-label">{label}</span>
        <span className="vr-value">{value || '—'}</span>
      </div>
    </div>
  )
}

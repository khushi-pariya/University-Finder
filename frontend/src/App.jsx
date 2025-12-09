import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import UniversityCard from './components/UniversityCard.jsx';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: API_BASE || undefined
});

export default function App() {
  const [countries, setCountries] = useState([]);
  const [countryInput, setCountryInput] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [provinces, setProvinces] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    client
      .get('/api/countries')
      .then((res) => setCountries(res.data || []))
      .catch(() => setCountries([]));
  }, []);

  useEffect(() => {
    if (!selectedCountry) {
      setProvinces([]);
      setSelectedProvince('');
      setUniversities([]);
      return;
    }

    setLoading(true);
    Promise.all([fetchProvinces(selectedCountry), fetchUniversities(selectedCountry, selectedProvince)])
      .catch((err) => setError(err.message || 'Failed to load data'))
      .finally(() => setLoading(false));
  }, [selectedCountry, selectedProvince]);

  const fetchProvinces = async (country) => {
    try {
      const res = await client.get('/api/provinces', { params: { country } });
      setProvinces(res.data || []);
      if (!res.data?.includes(selectedProvince)) {
        setSelectedProvince('');
      }
    } catch (err) {
      console.error(err);
      setProvinces([]);
    }
  };

  const fetchUniversities = async (country, province) => {
    setError('');
    try {
      const res = await client.get('/api/universities', { params: { country, province } });
      setUniversities(res.data || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Failed to load universities');
      setUniversities([]);
    }
  };

  const handleSearch = (evt) => {
    evt.preventDefault();
    if (!countryInput.trim()) {
      setError('Please enter a country');
      return;
    }
    setSelectedCountry(countryInput.trim());
  };

  const countrySuggestions = useMemo(() => countries.filter(Boolean), [countries]);

  return (
    <div className="layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-top">
          <div className="sidebar-logo">{sidebarOpen ? 'Dashboard' : ''}</div>
          <button
            type="button"
            className="toggle"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? '‹' : '›'}
          </button>
        </div>
        <nav className="sidebar-nav">
          <a className="nav-item active" href="#overview">
            <span className="nav-icon">🏠</span>
            {sidebarOpen && <span>Overview</span>}
          </a>
          <a className="nav-item" href="#analytics">
            <span className="nav-icon">📊</span>
            {sidebarOpen && <span>Analytics</span>}
          </a>
        </nav>
      </aside>

      <main className="main">
        <header className="heading">
          <div>
            <p className="eyebrow">Dashboard Overview</p>
            <h1>Welcome back! Here’s what’s happening today.</h1>
            <p className="muted">Search universities by country and filter by state/province.</p>
          </div>
        </header>

        <form className="controls" onSubmit={handleSearch}>
          <div className="field search-field">
            <label htmlFor="country">Country</label>
            <div className="input-shell">
              <span className="icon">🔍</span>
              <input
                id="country"
                list="countries"
                value={countryInput}
                onChange={(e) => {
                  const value = e.target.value;
                  setCountryInput(value);
                  setSelectedProvince('');
                  setSelectedCountry(value.trim());
                }}
                placeholder="Search country..."
                autoComplete="off"
              />
            </div>
            <datalist id="countries">
              {countrySuggestions.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="field">
            <label htmlFor="province">State / Province</label>
            <div className="input-shell">
              <span className="icon">⚙️</span>
              <select
                id="province"
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                disabled={!provinces.length}
              >
                <option value="">All</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="primary">
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {error && <div className="notice error">{error}</div>}
        {!loading && selectedCountry && universities.length === 0 && !error ? (
          <div className="notice muted">No universities found for this selection.</div>
        ) : null}

        <section className="grid">
          {universities.map((uni) => (
            <UniversityCard key={`${uni.name}-${uni.state_province || 'na'}`} university={uni} />
          ))}
        </section>

        <section className="analytics">
          <article className="card">
            <h3 className="card-title">Current country</h3>
            <p className="card-meta">{selectedCountry || 'None selected'}</p>
          </article>
          <article className="card">
            <h3 className="card-title">Available provinces</h3>
            <p className="card-meta">{provinces.length}</p>
          </article>
          <article className="card">
            <h3 className="card-title">Universities shown</h3>
            <p className="card-meta">{universities.length}</p>
          </article>
        </section>
      </main>
    </div>
  );
}


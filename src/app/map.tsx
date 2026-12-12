import { Ionicons } from '@expo/vector-icons';
import { createElement, useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLang } from '@/components/language-context';
import { fetchHospitals } from '@/services/camhealthApi';

const GREEN = '#057A55';
const NAVY = '#0F2744';

type Category = 'All' | 'Health Center' | 'Referral' | 'National';
type Tier = 'Health Center' | 'Referral Hospital' | 'National Hospital';

type Hospital = {
  id: string;
  name: string;
  badge: string;
  tier: Tier;
  category: 'Public' | 'Clinics';
  hasEr: boolean;
  distance: string;
  wait: string;
  doctor: string;
  lat: number;
  lng: number;
};

const HOSPITALS: Hospital[] = [
  {
    id: '1',
    name: 'Calmette Hospital',
    badge: 'Tier 3 • National Hospital',
    tier: 'National Hospital',
    category: 'Public',
    hasEr: true,
    distance: '1.2 km',
    wait: '~20 min',
    doctor: 'Dr. Chan Dara • Endocrinology',
    lat: 11.5762,
    lng: 104.9175,
  },
  {
    id: '2',
    name: 'Khmer-Soviet Hospital',
    badge: 'Tier 3 • National Hospital',
    tier: 'National Hospital',
    category: 'Public',
    hasEr: true,
    distance: '2.8 km',
    wait: '~35 min',
    doctor: 'Dr. Mey Pisey • General Care',
    lat: 11.5472,
    lng: 104.9092,
  },
  {
    id: '3',
    name: 'Chbar Ampov Referral Hospital',
    badge: 'Tier 2 • Referral Hospital',
    tier: 'Referral Hospital',
    category: 'Public',
    hasEr: true,
    distance: '3.4 km',
    wait: '~15 min',
    doctor: 'Dr. Sokunthea • District Care',
    lat: 11.5681,
    lng: 104.8975,
  },
  {
    id: '4',
    name: 'Tuol Tom Poung Health Center',
    badge: 'Tier 1 • Health Center',
    tier: 'Health Center',
    category: 'Clinics',
    hasEr: false,
    distance: '0.6 km',
    wait: '~10 min',
    doctor: 'Dr. Sophea • Primary Care',
    lat: 11.5615,
    lng: 104.9268,
  },
];

function buildLeafletHtml(items: Hospital[], selectedId: string) {
  const markersJson = JSON.stringify(items);
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #E8F0EE; }
  .leaflet-control-attribution { display: none !important; }
  .pin {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 5px 10px; border-radius: 16px; font-family: -apple-system, sans-serif;
    font-size: 11px; font-weight: 700; color: #fff; white-space: nowrap;
    box-shadow: 0 3px 10px rgba(0,0,0,0.25); border: 2px solid #fff;
  }
</style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: false }).setView([11.565, 104.914], 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19
  }).addTo(map);

  L.circleMarker([11.563, 104.916], {
    radius: 8, fillColor: '#2563EB', color: '#FFFFFF', weight: 3, fillOpacity: 1
  }).addTo(map);

  var data = ${markersJson};
  data.forEach(function(h) {
    var bg = h.category === 'Clinics' ? '#0284C7' : '#057A55';
    var sel = h.id === '${selectedId}' ? 'transform:scale(1.12);' : '';
    var icon = L.divIcon({
      className: '',
      html: '<div class="pin" style="background:' + bg + ';' + sel + '"><span>+</span><span>' + h.name.split(' ')[0] + '</span></div>',
      iconSize: [100, 28],
      iconAnchor: [50, 14]
    });
    L.marker([h.lat, h.lng], { icon: icon }).addTo(map);
  });
</script>
</body>
</html>`;
}

export default function MapScreen() {
  const { lang, t } = useLang();
  const [hospitals, setHospitals] = useState<Hospital[]>(HOSPITALS);
  const [filter, setFilter] = useState<Category>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('1');

  useEffect(() => {
    const coords: { lat: number; lng: number }[] = [
      { lat: 11.5615, lng: 104.9268 },
      { lat: 11.5535, lng: 104.9212 },
      { lat: 11.5762, lng: 104.9175 },
      { lat: 11.5681, lng: 104.8975 },
      { lat: 11.5472, lng: 104.9092 },
      { lat: 11.5712, lng: 104.9301 },
    ];
    fetchHospitals()
      .then((rows) => {
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped: Hospital[] = rows.map((h, idx) => {
          const isReferral = h.name.toLowerCase().includes('referral');
          const isNational = h.category === 'Public' && !isReferral;
          const tier: Tier = isNational
            ? 'National Hospital'
            : isReferral
              ? 'Referral Hospital'
              : 'Health Center';
          const pt = coords[idx % coords.length];
          return {
            id: h.id,
            name: h.name,
            badge: h.badge || tier,
            tier,
            category: h.category === 'Public' ? 'Public' : 'Clinics',
            hasEr: h.hasEr,
            distance: h.distance,
            wait: h.waitTime,
            doctor: `${h.doctor} • ${h.specialty}`,
            lat: pt.lat,
            lng: pt.lng,
          };
        });
        setHospitals(mapped);
        setSelectedId(mapped[0].id);
      })
      .catch(() => {});
  }, []);

  const visible = hospitals.filter((h) => {
    if (filter === 'Health Center' && h.tier !== 'Health Center') return false;
    if (filter === 'Referral' && h.tier !== 'Referral Hospital') return false;
    if (filter === 'National' && h.tier !== 'National Hospital') return false;
    if (search && !h.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const chipLabel = (item: Category) => {
    if (lang !== 'km') return item;
    const map: Record<Category, string> = {
      All: 'ទាំងអស់',
      'Health Center': 'មណ្ឌលសុខភាព',
      Referral: 'មន្ទីរពេទ្យបង្អែក',
      National: 'មន្ទីរពេទ្យជាតិ',
    };
    return map[item];
  };

  const activeHospital = visible.find((h) => h.id === selectedId) ?? visible[0] ?? HOSPITALS[0];

  return (
    <View style={styles.fullScreen}>
      {Platform.OS === 'web' ? (
        createElement('iframe', {
          srcDoc: buildLeafletHtml(visible, activeHospital.id),
          style: {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none',
          },
          title: 'Phnom Penh Hospital Map',
        })
      ) : (
        /* Interactive Stylized Phnom Penh Map for iOS / Android Expo Go */
        <View style={styles.nativeMapCanvas}>
          {/* Stylized Mekong / Tonle Sap River */}
          <View style={styles.riverStrip} />
          {/* Subtle Street Grid Lines */}
          <View style={[styles.roadH, { top: '32%' }]} />
          <View style={[styles.roadH, { top: '48%' }]} />
          <View style={[styles.roadH, { top: '64%' }]} />
          <View style={[styles.roadV, { left: '30%' }]} />
          <View style={[styles.roadV, { left: '54%' }]} />
          <View style={[styles.roadV, { left: '72%' }]} />

          <Text style={styles.cityWatermark}>PHNOM PENH</Text>

          {/* User Blue Location Dot */}
          <View style={styles.userDotWrap}>
            <View style={styles.userDotHalo} />
            <View style={styles.userDot} />
          </View>

          {/* Interactive Clickable Hospital Pins */}
          {visible.map((h, idx) => {
            const positions = [
              { top: '34%', left: '40%' },
              { top: '57%', left: '30%' },
              { top: '44%', left: '14%' },
              { top: '46%', left: '62%' },
            ] as const;
            const pos = positions[idx % positions.length];
            const isSel = h.id === activeHospital.id;
            const pinColor = h.category === 'Clinics' ? '#0284C7' : GREEN;
            return (
              <TouchableOpacity
                key={h.id}
                onPress={() => setSelectedId(h.id)}
                activeOpacity={0.9}
                style={[
                  styles.nativePin,
                  { top: pos.top, left: pos.left, backgroundColor: pinColor },
                  isSel && styles.nativePinSelected,
                ]}>
                <Text style={styles.nativePinPlus}>+</Text>
                <Text style={styles.nativePinText}>{h.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Floating Top Search & Clean Filter Chips (Always safely below iPhone Notch/Dynamic Island) */}
      <SafeAreaView edges={['top']} pointerEvents="box-none" style={styles.safeTopOverlay}>
        <View style={styles.topOverlay}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={18} color={GREEN} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search hospital or doctor..."
              placeholderTextColor="#64748B"
              style={styles.searchInput}
            />
            {search ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.chipRow}>
            {(['All', 'Health Center', 'Referral', 'National'] as const).map((item) => {
              const active = filter === item;
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => {
                    setFilter(item);
                    setSelectedId('');
                  }}
                  style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
                    {chipLabel(item)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </SafeAreaView>

      {/* Floating Bottom Hospital Selector + Card */}
      <View style={styles.bottomOverlay}>
        <View style={styles.quickSwitchRow}>
          {visible.map((h) => {
            const sel = h.id === activeHospital.id;
            return (
              <TouchableOpacity
                key={h.id}
                onPress={() => setSelectedId(h.id)}
                style={[styles.hospPill, sel && styles.hospPillActive]}>
                <Text style={[styles.hospPillTxt, sel && { color: '#FFF' }]} numberOfLines={1}>
                  {h.name.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.card}>
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.hospName}>{activeHospital.name}</Text>
              <Text style={styles.docLine}>{activeHospital.doctor}</Text>
            </View>
            <View style={activeHospital.category === 'Clinics' ? styles.tagBlue : styles.tagGreen}>
              <Text style={activeHospital.category === 'Clinics' ? styles.tagBlueTxt : styles.tagGreenTxt}>
                {activeHospital.badge}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="navigate-outline" size={14} color="#64748B" />
              <Text style={styles.metaTxt}>{activeHospital.distance}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={GREEN} />
              <Text style={styles.metaTxt}>{activeHospital.wait}</Text>
            </View>
            <TouchableOpacity
              style={styles.bookBtn}
              onPress={() => Alert.alert('Appointment', `Book visit at ${activeHospital.name}`)}>
              <Text style={styles.bookTxt}>Book</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: { flex: 1, backgroundColor: '#E8F0EE', position: 'relative' },
  nativeMapCanvas: { flex: 1, backgroundColor: '#EAF2EE', position: 'relative', overflow: 'hidden' },
  riverStrip: {
    position: 'absolute', right: -30, top: 0, bottom: 0, width: 95,
    backgroundColor: '#BAE6FD', transform: [{ skewX: '-8deg' }],
  },
  roadH: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#FFFFFF' },
  roadV: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: '#FFFFFF' },
  cityWatermark: {
    position: 'absolute', top: '50%', left: '34%', fontSize: 13, fontWeight: '800',
    color: '#94A3B8', letterSpacing: 2, opacity: 0.55,
  },
  userDotWrap: { position: 'absolute', top: '49%', left: '51%', alignItems: 'center', justifyContent: 'center' },
  userDotHalo: { position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(37, 99, 235, 0.22)' },
  userDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#2563EB', borderWidth: 2.5, borderColor: '#FFFFFF' },
  nativePin: {
    position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16,
    borderWidth: 2, borderColor: '#FFFFFF',
    shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 6, elevation: 4,
  },
  nativePinSelected: { transform: [{ scale: 1.12 }] },
  nativePinPlus: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  nativePinText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },

  safeTopOverlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  topOverlay: { paddingHorizontal: 14, paddingTop: 10, gap: 8 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, gap: 8,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, elevation: 4,
  },
  searchInput: { flex: 1, fontSize: 14, color: NAVY },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    backgroundColor: '#FFFFFF', paddingHorizontal: 13, paddingVertical: 6, borderRadius: 18,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },
  chipActive: { backgroundColor: GREEN },
  chipTxt: { fontSize: 12, fontWeight: '700', color: NAVY },
  chipTxtActive: { color: '#FFFFFF' },

  bottomOverlay: { position: 'absolute', bottom: 12, left: 14, right: 14, gap: 8 },
  quickSwitchRow: { flexDirection: 'row', gap: 6 },
  hospPill: {
    backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 11, paddingVertical: 5,
    borderRadius: 14, borderWidth: 1, borderColor: '#CBD5E1',
  },
  hospPillActive: { backgroundColor: NAVY, borderColor: NAVY },
  hospPillTxt: { fontSize: 11, fontWeight: '700', color: NAVY },

  card: {
    backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, gap: 10,
    shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 12, elevation: 6,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  hospName: { fontSize: 16, fontWeight: '800', color: NAVY },
  docLine: { fontSize: 12, color: '#64748B', marginTop: 2 },
  tagGreen: { backgroundColor: '#DCFCE7', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  tagGreenTxt: { color: '#166534', fontSize: 11, fontWeight: '800' },
  tagBlue: { backgroundColor: '#E0F2FE', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  tagBlueTxt: { color: '#0369A1', fontSize: 11, fontWeight: '800' },

  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaTxt: { fontSize: 12, fontWeight: '700', color: '#475569' },
  bookBtn: { backgroundColor: GREEN, paddingHorizontal: 22, paddingVertical: 9, borderRadius: 10, marginLeft: 'auto' },
  bookTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

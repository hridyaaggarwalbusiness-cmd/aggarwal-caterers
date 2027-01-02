const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  connectFirestoreEmulator,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  terminate,
} = require('firebase/firestore');
const assert = require('node:assert/strict');
const db = getFirestore(initializeApp({ projectId: 'demo-aggarwal' }));
connectFirestoreEmulator(db, '127.0.0.1', 8787);
const d = doc(db, 'inquiries/' + Date.now());
const data = {
  id: 'AC-ABC-1234',
  source: 'customer-web',
  name: 'Test',
  email: 'test@example.com',
  phone: '0000000000',
  eventType: 'Wedding',
  startDate: '2031-08-20',
  endDate: '',
  preferredTime: '',
  location: 'Test',
  guests: 100,
  budget: 10000,
  selectedMenuId: '',
  selectedMenuName: '',
  selectedItems: [],
  requirements: 'Mehendi, Live counters, Jain food',
  status: 'New',
  createdAt: new Date().toISOString(),
  serverCreatedAt: serverTimestamp(),
};
async function main() {
  for (const extra of [
    { status: 'Confirmed' },
    { name: '' },
    { guests: 1 },
    { createdBy: 'admin' },
    { preferences: ['Live counters'] },
  ])
    await assert.rejects(setDoc(d, { ...data, ...extra }), { code: 'permission-denied' });
  await setDoc(d, data);
  await assert.rejects(getDoc(d), { code: 'permission-denied' });
  await assert.rejects(updateDoc(d, { status: 'Cancelled' }), { code: 'permission-denied' });
  await assert.rejects(deleteDoc(d), { code: 'permission-denied' });
  console.log('Create, malformed requests, read, update, delete checks passed');
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => terminate(db));

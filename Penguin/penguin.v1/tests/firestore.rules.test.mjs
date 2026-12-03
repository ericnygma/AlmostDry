import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { doc, setDoc, getDoc, addDoc, collection, getDocs, query, where, updateDoc, deleteDoc, serverTimestamp, arrayUnion, arrayRemove } from 'firebase/firestore';

const env = await initializeTestEnvironment({
  projectId: 'demo-penguin',
  firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: '127.0.0.1', port: 8080 },
});
let pass = 0, fail = 0;
async function t(name, p) { try { await p; pass++; console.log('ok  ', name); } catch (e) { fail++; console.log('FAIL', name, e.message); } }

await env.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  for (const [uid, name] of [['alice','alice'],['bob','bob'],['eve','eve']])
    await setDoc(doc(db, 'users', uid), { username: name, email: `${name}@x`, avatar: '' });
  await setDoc(doc(db, 'messages', 'm1'), { fromUid:'alice', toUid:'bob', participants:['alice','bob'], from:'alice', to:'bob', avatar:'', content:'secret', sent:new Date() });
  await setDoc(doc(db, 'messages', 'legacy'), { from:'alice', to:'bob', content:'old', sent:new Date() });
  await setDoc(doc(db, 'feeds', 'f1'), { uid:'alice', username:'alice', content:'hi', likes:[], publishedAt:new Date() });
  await setDoc(doc(db, 'feeds', 'f2'), { uid:'bob', username:'bob', content:'yo', likes:['alice'], publishedAt:new Date() });
});
const alice = env.authenticatedContext('alice').firestore();
const bob = env.authenticatedContext('bob').firestore();
const eve = env.authenticatedContext('eve').firestore();
const anon = env.unauthenticatedContext().firestore();
const msg = (from, to, extra={}) => ({ fromUid:from, toUid:to, participants:[from,to], from, to, avatar:'', content:'hey', sent:serverTimestamp(), ...extra });

await t('sender reads own message', assertSucceeds(getDoc(doc(alice,'messages','m1'))));
await t('recipient reads message', assertSucceeds(getDoc(doc(bob,'messages','m1'))));
await t('outsider cannot read message', assertFails(getDoc(doc(eve,'messages','m1'))));
await t('signed-out cannot read message', assertFails(getDoc(doc(anon,'messages','m1'))));
await t('outsider cannot list all messages', assertFails(getDocs(collection(eve,'messages'))));
await t('scoped query works', assertSucceeds(getDocs(query(collection(bob,'messages'), where('participants','array-contains','bob')))));
await t("cannot query someone else's messages", assertFails(getDocs(query(collection(eve,'messages'), where('participants','array-contains','bob')))));
await t('legacy username-only message hidden', assertFails(getDoc(doc(bob,'messages','legacy'))));
await t('send as yourself', assertSucceeds(addDoc(collection(alice,'messages'), msg('alice','bob'))));
await t('cannot send as someone else', assertFails(addDoc(collection(eve,'messages'), msg('alice','bob'))));
await t('cannot fake sender name', assertFails(addDoc(collection(eve,'messages'), msg('eve','bob',{from:'alice'}))));
await t('cannot send to unknown account', assertFails(addDoc(collection(alice,'messages'), msg('alice','ghost'))));
await t('cannot add an extra reader', assertFails(addDoc(collection(eve,'messages'), msg('eve','bob',{participants:['eve','bob','alice']}))));
await t('cannot backdate', assertFails(addDoc(collection(alice,'messages'), msg('alice','bob',{sent:new Date(0)}))));
await t('cannot send empty', assertFails(addDoc(collection(alice,'messages'), msg('alice','bob',{content:''}))));
await t('cannot send over 225 chars', assertFails(addDoc(collection(alice,'messages'), msg('alice','bob',{content:'x'.repeat(226)}))));
await t('cannot edit a message', assertFails(updateDoc(doc(bob,'messages','m1'), {content:'edited'})));
await t('cannot delete a message', assertFails(deleteDoc(doc(alice,'messages','m1'))));
await t('signed-in can see profiles', assertSucceeds(getDoc(doc(eve,'users','alice'))));
await t('signed-out cannot see profiles', assertFails(getDoc(doc(anon,'users','alice'))));
await t('edit own profile', assertSucceeds(setDoc(doc(eve,'users','eve'), {username:'eve2'})));
await t("cannot edit someone else's profile", assertFails(setDoc(doc(eve,'users','alice'), {username:'x'})));
await t('read feed', assertSucceeds(getDocs(collection(eve,'feeds'))));
await t('post to feed as yourself', assertSucceeds(addDoc(collection(eve,'feeds'), {uid:'eve',username:'eve2',avatar:'',content:'yo',likes:[],publishedAt:serverTimestamp()})));
await t('cannot post as someone else', assertFails(addDoc(collection(eve,'feeds'), {uid:'alice',username:'alice',avatar:'',content:'yo',likes:[],publishedAt:serverTimestamp()})));
await t('like a post', assertSucceeds(updateDoc(doc(eve,'feeds','f1'), {likes: arrayUnion('eve')})));
await t('unlike a post', assertSucceeds(updateDoc(doc(eve,'feeds','f1'), {likes: arrayRemove('eve')})));
await t('cannot like as someone else', assertFails(updateDoc(doc(eve,'feeds','f1'), {likes: arrayUnion('bob')})));
await t("cannot remove someone else's like", assertFails(updateDoc(doc(eve,'feeds','f2'), {likes: arrayRemove('alice')})));
await t('cannot wipe all likes', assertFails(updateDoc(doc(eve,'feeds','f2'), {likes: []})));
await t("cannot rewrite someone's post", assertFails(updateDoc(doc(eve,'feeds','f1'), {content:'hacked'})));
await t("cannot delete someone's post", assertFails(deleteDoc(doc(eve,'feeds','f1'))));
await t('delete own post', assertSucceeds(deleteDoc(doc(alice,'feeds','f1'))));
console.log(`\n${pass} passed, ${fail} failed`);
await env.cleanup();
process.exit(fail ? 1 : 0);

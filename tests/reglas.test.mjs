import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { readFileSync } from "fs";
import { doc, setDoc, getDoc, addDoc, collection, serverTimestamp, updateDoc, deleteDoc, getDocs, query, orderBy } from "firebase/firestore";
const env = await initializeTestEnvironment({ projectId: "demo-auth", firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url),"utf8"), host:"127.0.0.1", port:8085 } });
const alice = env.authenticatedContext("alice", { email: "alice@test.com" }).firestore();
const bob = env.authenticatedContext("bob", { email: "bob@test.com" }).firestore();
const anon = env.unauthenticatedContext().firestore();
const perfil = (extra={}) => ({ nombre:"Alice", apellidos:"Smith", email:"alice@test.com", fechaNacimiento:"2000-01-01",
  direccion:{calle:"C/ Mayor 1",cp:"30107",ciudad:"Murcia",provincia:"Murcia"}, telefono:null, aceptaPrivacidad:true,
  aceptaComunicaciones:false, versionPolitica:"2026-12", creadoEn: serverTimestamp(), ...extra });
let n=0; const run=async(name,p)=>{ try{ await p; console.log("PASS",name);}catch(e){ n++; console.log("FAIL",name,e.message);} };
await run("crea propio perfil", assertSucceeds(setDoc(doc(alice,"usuarios/alice"), perfil())));
await run("no crea con password", assertFails(setDoc(doc(bob,"usuarios/bob"), {...perfil({email:"bob@test.com"}), password:"x"})));
await run("no crea perfil ajeno", assertFails(setDoc(doc(bob,"usuarios/alice2"), perfil({email:"bob@test.com"}))));
await run("no crea email distinto", assertFails(setDoc(doc(bob,"usuarios/bob"), perfil())));
await run("no crea sin privacidad", assertFails(setDoc(doc(bob,"usuarios/bob"), perfil({email:"bob@test.com",aceptaPrivacidad:false}))));
await run("anon no crea", assertFails(setDoc(doc(anon,"usuarios/x"), perfil())));
await run("lee propio", assertSucceeds(getDoc(doc(alice,"usuarios/alice"))));
await run("bob no lee alice", assertFails(getDoc(doc(bob,"usuarios/alice"))));
await run("anon no lee", assertFails(getDoc(doc(anon,"usuarios/alice"))));
await run("acceso propio", assertSucceeds(addDoc(collection(alice,"usuarios/alice/accesos"), {fecha:serverTimestamp(),tipo:"login",navegador:"UA"})));
await run("acceso fecha falsa", assertFails(addDoc(collection(alice,"usuarios/alice/accesos"), {fecha:new Date(2000,1,1),tipo:"login",navegador:"UA"})));
await run("acceso ajeno", assertFails(addDoc(collection(bob,"usuarios/alice/accesos"), {fecha:serverTimestamp(),tipo:"login",navegador:"UA"})));
await run("lee accesos ordenados", assertSucceeds(getDocs(query(collection(alice,"usuarios/alice/accesos"),orderBy("fecha","desc")))));
await run("bob no lee accesos alice", assertFails(getDocs(collection(bob,"usuarios/alice/accesos"))));
await run("update telefono", assertSucceeds(updateDoc(doc(alice,"usuarios/alice"),{telefono:"612345678"})));
await run("no update email", assertFails(updateDoc(doc(alice,"usuarios/alice"),{email:"otro@test.com"})));
await run("no delete", assertFails(deleteDoc(doc(alice,"usuarios/alice"))));
await env.cleanup(); console.log("fallos:",n); process.exit(n?1:0);

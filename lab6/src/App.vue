<script setup>
import { ref } from 'vue';
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { storage, auth, db } from './firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore';


const users = [
  {'uid' : 1, 
   'email': 'test1@email.pl',
   'password': 'haslo123'
  },
  
  {'uid' : 2, 
   'email': 'test2@email.pl',
   'password': 'haslo123'
  },

  {'uid' : 3, 
   'email': 'test3@email.pl',
   'password': 'haslo123'
  },
]

const user = ref();
const images = ref([]);
const selectedImage = ref(null);
const selectedUser = ref(null);
const error = ref('');

async function login(u){
 const result = await signInWithEmailAndPassword(auth, u.email, u.password);
 user.value = result.user;
};

function logout(){
 signOut(auth);
 user.value = null;
 images.value = [];
 selectedImage.value = null;
}

const fetchImages = async () =>{
 images.value.length = 0;

 const q = query(collection(db, 'images'), where('uid', '==', user.value.uid));
 const querySnapshot = await getDocs(q);

 querySnapshot.forEach((doc) =>{
 images.value.push({id: doc.id, ...doc.data()});
 });

 console.log(images.value);
};


const uploadImage = async (event) =>{
 const file = event.target.files[0];

 const fileRef = storageRef(storage, `pictures/${user.value.uid}/${file.name}`);

 await uploadBytes(fileRef, file);
 const downloadURL = await getDownloadURL(fileRef);

 await addDoc(collection(db, 'images'), {
  name : file.name,
  url: downloadURL,
  uid: user.value.uid
 });

 await fetchImages();
};


const downloadImage = (image) =>{
 const a = document.createElement('a');
 a.href = image.url;
 a.download = image.name;
 a.click();
}

const viewImage = (image) => {
  selectedImage.value = image.url;
}

const deleteImage = async (image) =>{
 const imageRef = storageRef(storage, `pictures/${user.value.uid}/${image.name}`);
 await deleteObject(imageRef);
 await deleteDoc(doc(db, 'images', image.id));
 await fetchImages();
};

onAuthStateChanged(auth, (u) => {
 user.value = u;
 if(u) fetchImages();
});

</script>

<template>
  <h1>Galeria zdjęć</h1>
  <p v-if="error">{{ error }}</p>

  <div v-if="!user">
    <select v-model="selectedUser">
      <option v-for="u in users" :key="u.uid" :value ="u">{{ u.email }}</option>
    </select>
    <button @click="login(selectedUser)" :disabled="!selectedUser">Zaloguj</button>
  </div>

  <div v-else>
    <p>Zalogowano: {{ user.email }} <button @click="logout">Wyloguj</button></p>
    <input type="file" accept="image/*" @change="uploadImage" />

    <div v-if="selectedImage">
      <h2>Podgląd zdjęcia</h2>
      <img :src="selectedImage" style="max-width: 600px; max-height: 400px;" />
    </div>

    <h2>Zdjęcia</h2>
    <table>
      <tbody>
        <tr v-for="image in images" :key="image.id">
          <td>
            <img :src="image.url" @click="viewImage(image)" style="width: 170px; height: 100px; cursor: pointer;" />
          </td>
          <td>{{ image.name }}</td>
          <td><button @click="downloadImage(image)">Pobierz</button></td>
          <td><button @click="deleteImage(image)">Usuń</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

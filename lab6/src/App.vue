<script setup>
import { ref } from 'vue';
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { storage, auth } from './firebase';

const users = ['user1@test.pl', 'user2@test.pl', 'user3@test.pl'];
const password = 'haslo123';

const email = ref(users[0]);
const user = ref(null);
const images = ref([]);
const selectedImage = ref(null);
const error = ref('');

const fetchImages = async () => {
  const uid = user.value.uid;
  const result = await listAll(storageRef(storage, `pictures/${uid}`));
  const list = await Promise.all(
    result.items.map(async (item) => ({
      id: item.fullPath,
      name: item.name,
      url: await getDownloadURL(item),
    }))
  );
  // użytkownik mógł się w międzyczasie zmienić
  if (user.value?.uid === uid) images.value = list;
};

const run = async (action) => {
  error.value = '';
  try {
    await action();
  } catch (e) {
    console.error(e);
    error.value = `Błąd: ${e.code || e.message}`;
  }
};

onAuthStateChanged(auth, (currentUser) => {
  user.value = currentUser;
  images.value = [];
  selectedImage.value = null;
  if (currentUser) run(fetchImages);
});

const login = () => run(() => signInWithEmailAndPassword(auth, email.value, password));
const logout = () => run(() => signOut(auth));

const uploadImage = (event) => run(async () => {
  const input = event.target;
  const file = input.files[0];
  if (!file) return;

  await uploadBytes(storageRef(storage, `pictures/${user.value.uid}/${file.name}`), file, {
    contentType: file.type,
    // dzięki temu "Pobierz" zapisuje plik na dysku
    contentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
  });
  input.value = '';
  await fetchImages();
});

const deleteImage = (image) => run(async () => {
  await deleteObject(storageRef(storage, image.id));
  if (selectedImage.value === image.url) selectedImage.value = null;
  await fetchImages();
});

const viewImage = (image) => {
  selectedImage.value = image.url;
};

const downloadImage = (image) => {
  const a = document.createElement('a');
  a.href = image.url;
  a.download = image.name;
  a.click();
};
</script>

<template>
  <h1>Galeria zdjęć</h1>
  <p v-if="error">{{ error }}</p>

  <div v-if="!user">
    <select v-model="email">
      <option v-for="u in users" :key="u" :value="u">{{ u }}</option>
    </select>
    <button @click="login">Zaloguj</button>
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

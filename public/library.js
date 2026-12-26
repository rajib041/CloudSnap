const gallery = document.querySelector('#gallery');
const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const message = document.querySelector('#status');
const action = document.querySelector('#action');
const composer = document.querySelector('#composer');
const form = document.querySelector('form');
const imageInput = document.querySelector('#image');
const captionInput = document.querySelector('#caption');
const preview = document.querySelector('#preview');
const errorMessage = document.querySelector('#error');

let posts = [];

// 1. Load all posts from the backend.
async function loadPosts() {
  gallery.replaceChildren();
  document.querySelector('#count').hidden = true;
  message.hidden = false;
  document.querySelector('#headline').textContent = 'Loading posts...';
  action.hidden = true;
  search.disabled = true;
  sort.disabled = true;
  document.querySelector('.create').disabled = true;

  try {
    const response = await fetch('/posts');
    if (!response.ok) throw new Error('Could not load posts');

    const data = await response.json();
    posts = data.posts;
    search.disabled = false;
    sort.disabled = false;
    showPosts();
  } catch (error) {
    document.querySelector('#headline').textContent = 'Could not load posts';
    action.textContent = 'Try again';
    action.onclick = loadPosts;
    action.hidden = false;
  }

  document.querySelector('.create').disabled = false;
}

// 2. Search captions, sort posts by date, and show the results.
function showPosts() {
  const keyword = search.value.trim().toLowerCase();
  gallery.replaceChildren();

  posts.sort(function (a, b) {
    if (sort.value === 'old') return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  for (const post of posts) {
    if (post.caption.toLowerCase().includes(keyword)) {
      addCard(post);
    }
  }

  const count = gallery.childElementCount;
  document.querySelector('#heading').textContent = keyword ? 'Search results' : 'All posts';
  document.querySelector('#count').hidden = false;
  document.querySelector('#count').textContent = count;
  message.hidden = count > 0;
  action.hidden = false;

  if (posts.length === 0) {
    document.querySelector('#headline').textContent = 'No posts yet';
    action.textContent = 'Create your first post';
    action.onclick = openForm;
  } else if (count === 0) {
    document.querySelector('#headline').textContent = 'No matching posts';
    action.textContent = 'Clear search';
    action.onclick = function () {
      search.value = '';
      showPosts();
    };
  }
}

// 3. Copy the card from index.html and add the photo, caption, and date.
function addCard(post) {
  const template = document.querySelector('#postCard');
  const card = template.content.querySelector('.card').cloneNode(true);
  const date = new Date(post.createdAt).toLocaleDateString();

  card.querySelector('img').src = post.imageUrl;
  card.querySelector('span').textContent = post.caption;
  card.querySelector('small').textContent = date;
  gallery.appendChild(card);

  card.onclick = function () {
    document.querySelector('#viewer img').src = post.imageUrl;
    document.querySelector('#viewer img').alt = post.caption;
    document.querySelector('#viewer p').textContent = post.caption;
    document.querySelector('#viewer small').textContent = date;
    document.querySelector('#viewer').showModal();
  };
}

// 4. Show a preview when the user selects a photo.
function openForm() {
  form.reset();
  showPreview();
  composer.showModal();
}

function showPreview() {
  if (preview.src) URL.revokeObjectURL(preview.src);
  preview.removeAttribute('src');
  preview.hidden = true;
  errorMessage.textContent = '';
  document.querySelector('#drop strong').textContent = 'Choose an image';

  const image = imageInput.files[0];
  if (!image) return;
  if (!image.type.startsWith('image/')) {
    imageInput.value = '';
    errorMessage.textContent = 'Please choose an image file.';
    return;
  }

  preview.src = URL.createObjectURL(image);
  preview.hidden = false;
  document.querySelector('#drop strong').textContent = 'Change image';
}

// 5. Use FormData to send the image and caption to the backend.
async function createPost(event) {
  event.preventDefault();
  const caption = captionInput.value.trim();
  if (!caption) {
    errorMessage.textContent = 'Please write a caption.';
    return;
  }

  const data = new FormData();
  data.append('image', imageInput.files[0]);
  data.append('caption', caption);

  const button = form.querySelector('button');
  composer.inert = true;
  composer.setAttribute('closedby', 'none');
  button.textContent = 'Uploading...';
  errorMessage.textContent = '';

  try {
    const response = await fetch('/posts', {
      method: 'POST',
      body: data
    });
    if (!response.ok) throw new Error('Upload failed');

    composer.close();
    search.value = '';
    sort.value = 'new';
    document.querySelector('#toast').hidden = false;
    setTimeout(function () {
      document.querySelector('#toast').hidden = true;
    }, 3000);

    loadPosts();
  } catch (error) {
    errorMessage.textContent = 'Upload failed. Please try again.';
  } finally {
    composer.inert = false;
    composer.removeAttribute('closedby');
    button.textContent = 'Create post';
  }
}

// Connect the buttons and inputs to their functions.
document.querySelector('.create').onclick = openForm;
document.querySelector('#composer button').onclick = function () {
  composer.close();
};
document.querySelector('#viewer button').onclick = function () {
  document.querySelector('#viewer').close();
};
imageInput.onchange = showPreview;
form.onsubmit = createPost;
search.oninput = showPosts;
sort.onchange = showPosts;

loadPosts();

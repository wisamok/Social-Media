const baseUrl = "https://tarmeezacademy.com/api/v1";
let currentPage =1;
let lastPage =1;


// INFINTE SCROLL

window.addEventListener("scroll", function(){

const endOfPage = window.innerHeight + window.pageYOffset >= document.body.offsetHeight;
console.log(endOfPage);

if(endOfPage && currentPage < lastPage){
  currentPage = currentPage + 1
  getPosts(currentPage)
  console.log(currentPage)
}

})
// INFINTE SCROLL



setupUI()

function renderTags(tags) {
  return tags.map(tag => `<span class="badge bg-secondary me-1">${tag}</span>`).join("");
}


async function getPosts(page = 1) {
  try {
    const response = await fetch(`${baseUrl}/posts?limit=20&page=${page}`);
    
    console.log("Status:", response.status);
    const posts = await response.json();
    lastPage = posts.meta.last_page;
    console.log("Posts:", posts.data);
    
    for (let post of posts.data) {
      let postId = post.id
      let profile = post.author.id
      // Show or hie edit button
      let user = getUser()
      let isMyPost = user != null && post.author.id == user.id
      let editBtnContent = ``
      if (isMyPost){
          editBtnContent = `<button class="btn btn-secondary mt-1" style="float: right;" onclick="editPost('${encodeURIComponent(JSON.stringify(post))}')">Edit</button>`
      }
      // Show or hie edit button
      document.getElementById("posts-container").innerHTML += `
        <div class="card shadow my-4">
          <div class="card-header" style="display: flex; justify-content: space-between">
          <div onclick="sendProfileId(${profile})">
              <img src="${typeof post.author.profile_image === "string" ? post.author.profile_image : ""}" alt="profile picture" class="rounded-circle border border-2" width="50" height="50">
              <span class="ms-2 fw-bold">${post.author.name}</span>
          </div>
          <span> ${editBtnContent}</span> 
          </div>
          <div class="card-body" onclick="postidd(${postId})">
            ${typeof post.image === "string" ? `<img src="${post.image}" alt="post image" class="w-100 mb-3" style="height:300px; object-fit:cover;">` : ""}
            <h6 class="card-title" style="color: gray;">${post.created_at}</h6>
            <p class="card-text">${post.body}</p>
            <hr>
              <i class="fa-solid fa-pen"></i><a href="#">${post.comments_count} Comments</a>
               ${renderTags(post.tags)}
          </div>
        </div>
      `;
    }

  } catch (error) {
    console.log("حدث خطأ:", error);
  }
}

getPosts();

async function loginBtn() {
  const username = document.getElementById("userName-input").value;
  const password = document.getElementById("password-input").value;
  
  try {
    const response = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Login failed:", data.message);
      return;
    }

    localStorage.setItem("Token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    const modal = document.getElementById("exampleModal");
    const modalInstance = bootstrap.Modal.getInstance(modal);
    modalInstance.hide();
    setupUI();
    showAlert('You have been logged in successfully.');
  } catch (error) {
    console.log("حدث خطأ:", error);
  }
}


    function setupUI() { 
    const token = localStorage.getItem("Token");
    const userRaw = localStorage.getItem("user");

    const loginBtn = document.getElementById("login-btn");
    const registerBtn = document.getElementById("register-btn");
    const logoutBtn = document.getElementById("logout-btn");
    const createPostBtn = document.getElementById("createPost");
    const profileDiv = document.getElementById("profile-div");
    // const commentUpdate = document.getElementById("comment-update");

    if (token) {
        // المستخدم مسجل دخول -> إخفاء أزرار الدخول والتسجيل
        loginBtn.classList.add("d-none");
        registerBtn.classList.add("d-none");
        
        
        // إظهار أزرار التحكم والبروفايل (عن طريق إزالة كلاس الإخفاء)
        logoutBtn.classList.remove("d-none");
        // commentUpdate.style.display = "block";
        if (createPostBtn !=null){

        createPostBtn.classList.remove("d-none");
        }
        
        profileDiv.classList.remove("d-none");

        // جلب وعرض بيانات البروفايل بأمان لضمان عدم كسر الصورة أو الاسم
        if (userRaw && userRaw !== "undefined") {
        try {
            const user = JSON.parse(userRaw);
            
            // تحديث الاسم
            const nameEl = document.getElementById("profile-name");
            if (nameEl && user.name) {
            nameEl.textContent = user.name;
            }

            // حل مشكلة الصورة المكسورة: التحقق من الرابط أولاً
            const imgEl = document.getElementById("profile-img");
            if (imgEl) {
            if (user.profile_image && typeof user.profile_image === "string" && user.profile_image !== "") {
                imgEl.src = user.profile_image;
            } else {
                // إذا كانت الصورة فارغة من السيرفر، نضع صورة افتراضية رمادية لمنع ظهور العلامة المكسورة
                imgEl.src = "https://via.placeholder.com/40"; 
            }
            }
        } catch (error) {
            console.log("خطأ في قراءة بيانات المستخدم:", error);
        }
        }

    } else {
        // المستخدم غير مسجل -> إظهار أزرار الدخول والتسجيل
        loginBtn.classList.remove("d-none");
        registerBtn.classList.remove("d-none");
        
        // إخفاء البروفايل وأزرار التحكم
        logoutBtn.classList.add("d-none");
        createPostBtn.classList.add("d-none");
        profileDiv.classList.add("d-none");
       
    }
    }


function logoutBtn() {
  localStorage.removeItem("Token"); // Remove the token from localStorage
  localStorage.removeItem("user"); // Remove the user data from localStorage
  
  setupUI(); // Update the UI after logout
  showAlert('You have been logged out successfully.'); // Show a success alert
}



async function registerBtn() {

  const token = localStorage.getItem("Token");
  const username = document.getElementById("reg-userName-input").value;
  const name = document.getElementById("Name-input").value;
  const password = document.getElementById("reg-password-input").value;
  const image = document.getElementById("image-register-input").files[0];

let formData = new FormData();
    formData.append("username", username);
    formData.append("name", name);
    formData.append("password", password);
    if (image) {
      formData.append("image", image);
    }
    try {
        const response = await fetch(`${baseUrl}/register`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });  
    const data = await response.json();
    localStorage.setItem("Token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
     console.log(data)
     document.getElementById("profile-name").innerHTML = data.username;
    document.getElementById("profile-img").src = data.user.profile_image;
    const modal = document.getElementById("registerModal");
    const modalInstance = bootstrap.Modal.getInstance(modal);
    modalInstance.hide();
    setupUI();

  } catch (error) {
    // alert(error);
    console.log("حدث خطأ:", error);

  }
}


function showAlert(message, type="success") {
  const alertPlaceholder = document.getElementById('liveAlertPlaceholder')
const appendAlert = (message, type) => {
  const wrapper = document.createElement('div')
  wrapper.innerHTML = [
    `<div class="alert alert-${type} alert-dismissible" role="alert">`,
    `   <div>${message}</div>`,
    '   <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>',
    '</div>'
  ].join('')

  alertPlaceholder.append(wrapper)
}
appendAlert(message, type)
// setTimeout(() => {
//  const alert = bootstrap.Alert.getOrCreateInstance('#liveAlertPlaceholder')
// alert.()
// }, 3000);

}

async function creatNewPost() {
    let postId = document.getElementById("post-id").value
    let isCreate = postId == null || postId == ""
    


    const token = localStorage.getItem("Token");
    const title = document.getElementById("post-title-input").value;
    const body = document.getElementById("post-body-input").value;
    const image = document.getElementById("post-image-input").files[0];
    let formData = new FormData();
    formData.append("title", title);
    formData.append("body", body);
    if (image) {
      formData.append("image", image);
    }
    try {
        let url = ``
        if(isCreate){
          url = `${baseUrl}/posts`
            const response = await fetch(`${url}`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });
        const data = await response.json();
         getPosts();
        console.log("Post created:", data);
        const modalInstance = bootstrap.Modal.getInstance(document.getElementById("createPostModal"));
        modalInstance.hide();
        setupUI();
        }else{
            formData.append("_method", "put")
            url = `${baseUrl}/posts/${postId}`
            const response = await fetch(`${url}`, {
            method: "post",
            headers: {
                "Authorization": `Bearer ${token}`
            },
            body: formData
        });
        const data = await response.json();
         getPosts();
        console.log("Post created:", data);
        const modalInstance = bootstrap.Modal.getInstance(document.getElementById("createPostModal"));
        modalInstance.hide();
        setupUI();
        }

     
        
       
        
        // Optionally, you can refresh the posts list or show a success message here.
    } catch (error) {
        console.error("Error creating post:", error);
        const errorMessage = error.message;
        showAlert(errorMessage, type="danger");
    }   
    
     
  };


function postidd(postId){
  window.location.href = `postDetails.html?postid=${postId}`;


  }


function editPost(obj){
 let post = JSON.parse(decodeURIComponent(obj))
  console.log(post)

  document.getElementById("post-id").value = post.id
  document.getElementById("submitBtn").innerHTML = "Upate"
  document.getElementById("editPostTitle").innerHTML = "Edit Post"
  document.getElementById("post-title-input").value = post.title
  document.getElementById("post-body-input").value = post.body
  let editPostModal = new bootstrap.Modal(document.getElementById("createPostModal"), {})
  editPostModal.toggle()
}

function getUser(){
  let user = null;
  const userToken = localStorage.getItem("user");
  if(userToken != null){
    user = JSON.parse(userToken)
  }
  return user
}


function sendProfileId(author){
 
 window.location.href = `profile.html?authorid=${author}`;
}



document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username");
  const token = localStorage.getItem("token");
  const navbarUser = document.getElementById("navbar-user");

  // ---------- Navbar ----------
  if (navbarUser) {
    if (username && token) {
      navbarUser.innerHTML = `
        <span class="welcome-text">Welcome, ${username}</span>
        <button id="logoutBtn" class="logout-btn">Logout</button>
      `;
      document.getElementById("logoutBtn").addEventListener("click", () => {
        localStorage.removeItem("username");
        localStorage.removeItem("token");
        window.location.href = "login.html";
      });
    } else {
      navbarUser.innerHTML = `
        <a href="login.html">Login</a> | 
        <a href="register.html">Register</a>
      `;
    }
  }

  // ---------- Home: Fetch posts ----------
  const postsContainer = document.getElementById("posts");
  if (postsContainer) {
    fetch("http://localhost:5000/api/posts?" + new Date().getTime())
      .then(res => res.json())
      .then(posts => {
        if (!posts || posts.length === 0) {
          postsContainer.innerHTML = "<p>No posts yet! Be the first ✍️</p>";
        } else {
          postsContainer.innerHTML = posts.map(post => {
            // Only show delete button if current user is author
            const deleteBtn = (username && post.author === username) ? 
              `<button class="delete-btn" data-id="${post.id}">🗑 Delete</button>` : "";

            return `
              <div class="post">
                <h2>${post.title}</h2>
                <p>${post.content}</p>
                <small>By ${post.author}</small>
                ${deleteBtn}
              </div>
            `;
          }).join("");

          // Attach delete events only to visible delete buttons
          document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
              const postId = btn.dataset.id;

              if (!confirm("Are you sure you want to delete this post?")) return;

              try {
                const res = await fetch(`http://localhost:5000/api/posts/${postId}`, {
                  method: "DELETE",
                  headers: {
                    "Authorization": "Bearer " + token
                  }
                });

                const data = await res.json();

                if (res.status === 200) {
                  alert("Post deleted!");
                  window.location.reload(); // refresh posts
                } else {
                  alert("Error: " + (data.error || "Could not delete"));
                }
              } catch (err) {
                console.error(err);
                alert("Error deleting post");
              }
            });
          });
        }
      })
      .catch(err => {
        console.error(err);
        postsContainer.innerHTML = "<p>Error loading posts.</p>";
      });
  }

  // ---------- Create: Add post ----------
  const createForm = document.getElementById("createForm");
  if (createForm) {
    if (!token) {
      alert("You must be logged in to create a post");
      window.location.href = "login.html";
      return;
    }

    createForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("title").value.trim();
      const content = document.getElementById("content").value.trim();

      if (!title || !content) {
        alert("Please fill in all fields.");
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/api/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
          },
          body: JSON.stringify({ title, content })
        });

        const data = await res.json();

        if (res.status !== 200 && res.status !== 201) {
          alert("Error: " + (data.error || "Unknown error"));
          return;
        }

        // Reload index page to show new post
        window.location.href = "index.html";

      } catch (err) {
        console.error(err);
        alert("Error creating post. Check console for details.");
      }
    });
  }
});

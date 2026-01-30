let editingPostId = null;
let editingCommentId = null;

document.addEventListener('DOMContentLoaded', function() {
    loadPosts();
    loadComments();
});

function getNextId(items) {
    if (!items || items.length === 0) {
        return "1";
    }
    const maxId = Math.max(...items.map(item => parseInt(item.id) || 0));
    return String(maxId + 1);
}

async function loadPosts() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let body = document.getElementById('post-body');
        body.innerHTML = "";
        
        for (const post of posts) {
            body.innerHTML += convertPostToHTML(post);
        }
    } catch (error) {
        console.error('Error loading posts:', error);
    }
}

function convertPostToHTML(post) {
    const isDeleted = post.isDeleted === true;
    const deletedClass = isDeleted ? 'class="deleted"' : '';
    const actionButton = isDeleted 
        ? `<button class="btn-restore" onclick="restorePost('${post.id}')">Khôi phục</button>`
        : `<button class="btn-edit" onclick="editPost('${post.id}')">Sửa</button>
           <button class="btn-delete" onclick="deletePost('${post.id}')">Xóa</button>`;
    
    return `<tr ${deletedClass}>
        <td>${post.id}</td>
        <td>${post.title}</td>
        <td>${post.views}</td>
        <td>${actionButton}</td>
    </tr>`;
}

async function savePost(event) {
    event.preventDefault();
    
    const title = document.getElementById('post-title').value;
    const views = document.getElementById('post-views').value;
    
    try {
        if (editingPostId) {
            const res = await fetch(`http://localhost:3000/posts/${editingPostId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    title: title,
                    views: parseInt(views)
                })
            });
            
            if (res.ok) {
                console.log('Post updated successfully');
                clearPostForm();
                loadPosts();
            }
        } else {
            const allPostsRes = await fetch('http://localhost:3000/posts');
            const allPosts = await allPostsRes.json();
            const nextId = getNextId(allPosts);
            
            const res = await fetch('http://localhost:3000/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: nextId,
                    title: title,
                    views: parseInt(views),
                    isDeleted: false
                })
            });
            
            if (res.ok) {
                console.log('Post created successfully');
                clearPostForm();
                loadPosts();
            }
        }
    } catch (error) {
        console.error('Error saving post:', error);
    }
}

async function editPost(id) {
    try {
        const res = await fetch(`http://localhost:3000/posts/${id}`);
        if (res.ok) {
            const post = await res.json();
            document.getElementById('post-id').value = post.id;
            document.getElementById('post-title').value = post.title;
            document.getElementById('post-views').value = post.views;
            editingPostId = id;
            
            document.getElementById('post-form').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error loading post for edit:', error);
    }
}

async function deletePost(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
        return;
    }
    
    try {
        const res = await fetch(`http://localhost:3000/posts/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                isDeleted: true
            })
        });
        
        if (res.ok) {
            console.log('Post deleted successfully');
            loadPosts();
        }
    } catch (error) {
        console.error('Error deleting post:', error);
    }
}

async function restorePost(id) {
    try {
        const res = await fetch(`http://localhost:3000/posts/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                isDeleted: false
            })
        });
        
        if (res.ok) {
            console.log('Post restored successfully');
            loadPosts();
        }
    } catch (error) {
        console.error('Error restoring post:', error);
    }
}

function clearPostForm() {
    document.getElementById('post-id').value = 'Auto-generated';
    document.getElementById('post-title').value = '';
    document.getElementById('post-views').value = '';
    editingPostId = null;
}

async function loadComments() {
    try {
        let res = await fetch('http://localhost:3000/comments');
        let comments = await res.json();
        let body = document.getElementById('comment-body');
        body.innerHTML = "";
        
        for (const comment of comments) {
            body.innerHTML += convertCommentToHTML(comment);
        }
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

function convertCommentToHTML(comment) {
    const isDeleted = comment.isDeleted === true;
    const deletedClass = isDeleted ? 'class="deleted"' : '';
    const actionButton = isDeleted 
        ? `<button class="btn-restore" onclick="restoreComment('${comment.id}')">Khôi phục</button>`
        : `<button class="btn-edit" onclick="editComment('${comment.id}')">Sửa</button>
           <button class="btn-delete" onclick="deleteComment('${comment.id}')">Xóa</button>`;
    
    return `<tr ${deletedClass}>
        <td>${comment.id}</td>
        <td>${comment.text}</td>
        <td>${comment.postId}</td>
        <td>${actionButton}</td>
    </tr>`;
}

async function saveComment(event) {
    event.preventDefault();
    
    const text = document.getElementById('comment-text').value;
    const postId = document.getElementById('comment-post-id').value;
    
    try {
        if (editingCommentId) {
            const res = await fetch(`http://localhost:3000/comments/${editingCommentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    postId: postId
                })
            });
            
            if (res.ok) {
                console.log('Comment updated successfully');
                clearCommentForm();
                loadComments();
            }
        } else {
            const allCommentsRes = await fetch('http://localhost:3000/comments');
            const allComments = await allCommentsRes.json();
            const nextId = getNextId(allComments);
            
            const res = await fetch('http://localhost:3000/comments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id: nextId,
                    text: text,
                    postId: postId,
                    isDeleted: false
                })
            });
            
            if (res.ok) {
                console.log('Comment created successfully');
                clearCommentForm();
                loadComments();
            }
        }
    } catch (error) {
        console.error('Error saving comment:', error);
    }
}

async function editComment(id) {
    try {
        const res = await fetch(`http://localhost:3000/comments/${id}`);
        if (res.ok) {
            const comment = await res.json();
            document.getElementById('comment-id').value = comment.id;
            document.getElementById('comment-text').value = comment.text;
            document.getElementById('comment-post-id').value = comment.postId;
            editingCommentId = id;
            
            document.getElementById('comment-form').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error loading comment for edit:', error);
    }
}

async function deleteComment(id) {
    if (!confirm('Bạn có chắc chắn muốn xóa bình luận này?')) {
        return;
    }
    
    try {
        const res = await fetch(`http://localhost:3000/comments/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                isDeleted: true
            })
        });
        
        if (res.ok) {
            console.log('Comment deleted successfully');
            loadComments();
        }
    } catch (error) {
        console.error('Error deleting comment:', error);
    }
}

async function restoreComment(id) {
    try {
        const res = await fetch(`http://localhost:3000/comments/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                isDeleted: false
            })
        });
        
        if (res.ok) {
            console.log('Comment restored successfully');
            loadComments();
        }
    } catch (error) {
        console.error('Error restoring comment:', error);
    }
}

function clearCommentForm() {
    document.getElementById('comment-id').value = 'Auto-generated';
    document.getElementById('comment-text').value = '';
    document.getElementById('comment-post-id').value = '';
    editingCommentId = null;
}

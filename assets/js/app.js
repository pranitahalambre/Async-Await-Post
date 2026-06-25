const cl = console.log;

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');

const spinner = document.getElementById('spinner');
const postContainer = document.getElementById('postContainer');

let postArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
        showConfirmButton: false
    });
}

async function makeApiCall(methodName, apiUrl, msgBody = null) {
    try {
        const response = await fetch(apiUrl, {
            method: methodName,
            headers: {'Content-Type': 'application/json'},
            body: msgBody ? JSON.stringify(msgBody) : null
        });

        if (!response.ok) {
            throw new Error(`Error : ${response.status}`);
        }

        return response.status !== 204
            ? await response.json()
            : {};

    } catch (err) {
        throw err;
    }
}

function createPostCards(arr) {
    let result = '';

    arr.forEach(post => {
        result += `
        <div class="col-md-4 mt-3" id="${post.id}">
            <div class="card h-100 shadow">
                <div class="card-header">
                    <h5>${post.title}</h5>
                </div>

                <div class="card-body">
                    <p>${post.body}</p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-success">
                        Edit
                         <i class="fa-solid fa-user-pen"></i>
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                        <i class="fa-solid fa-trash-can-arrow-up"></i>
                    </button>
                </div>
            </div>
        </div>`;
    });

    postContainer.innerHTML = result;
}

async function fetchPosts() {
    try {
        spinner.classList.remove('d-none');

        const res = await makeApiCall('GET', POST_URL);

        postArr = res;

        createPostCards([...res].reverse());

    } catch (err) {
        snackbar(err.message, 'error');
    } finally {
        spinner.classList.add('d-none');
    }
}

async function onPostSubmit(eve) {
    eve.preventDefault();

    const POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    try {
        spinner.classList.remove('d-none');

        const res = await makeApiCall(
            'POST',
            POST_URL,
            POST_OBJ
        );

        const col = document.createElement('div');

        col.className = 'col-md-4 mb-3';
        col.id = res.id;

        col.innerHTML = `
        <div class="card h-100 shadow">
            <div class="card-header">
                <h5>${POST_OBJ.title}</h5>
            </div>

            <div class="card-body">
                <p>${POST_OBJ.body}</p>
            </div>

            <div class="card-footer d-flex justify-content-between">
                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-success">
                    Edit
                    <i class="fa-solid fa-user-pen"></i>
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                    <i class="fa-solid fa-trash-can-arrow-up"></i>
                </button>
            </div>
        </div>`;

        postContainer.prepend(col);

        postForm.reset();

        snackbar('Post Added Successfully', 'success');

    } catch (err) {
        snackbar(err.message, 'error');
    } finally {
        spinner.classList.add('d-none');
    }
}

async function onEdit(ele) {
    const EDIT_ID = ele.closest('.col-md-4').id;

    localStorage.setItem('EDIT_ID', EDIT_ID);

    try {
        spinner.classList.remove('d-none');

        const res = await makeApiCall(
            'GET',
            `${POST_URL}/${EDIT_ID}`
        );

        titleControl.value = res.title;
        bodyControl.value = res.body;
        userIdControl.value = res.userId;

        addPostBtn.classList.add('d-none');
        updatePostBtn.classList.remove('d-none');

        postForm.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

    } catch (err) {
        snackbar(err.message, 'error');
    } finally {
        spinner.classList.add('d-none');
    }
}

async function onPostUpdate() {
    const UPDATE_ID = localStorage.getItem('EDIT_ID');

    const UPDATED_OBJ = {
        id: UPDATE_ID,
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    try {
        spinner.classList.remove('d-none');

        await makeApiCall(
            'PATCH',
            `${POST_URL}/${UPDATE_ID}`,
            UPDATED_OBJ
        );

        const card = document.getElementById(UPDATE_ID);

        card.querySelector('.card-header h5').textContent =
            UPDATED_OBJ.title;

        card.querySelector('.card-body p').textContent =
            UPDATED_OBJ.body;

        postForm.reset();

        addPostBtn.classList.remove('d-none');
        updatePostBtn.classList.add('d-none');

        localStorage.removeItem('EDIT_ID');

        card.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        snackbar('Post Updated Successfully', 'success');

    } catch (err) {
        snackbar(err.message, 'error');
    } finally {
        spinner.classList.add('d-none');
    }
}

async function onRemove(ele) {
    const REMOVE_ID = ele.closest('.col-md-4').id;

    const result = await Swal.fire({
        title: `Are you sure?You want to delete this post with id ${REMOVE_ID}!`,
        text: "You won't be able to revert it!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, Delete it!'
    });

    if (!result.isConfirmed) return;

    try {
        spinner.classList.remove('d-none');

        await makeApiCall('DELETE',
            `${POST_URL}/${REMOVE_ID}`
        );

        ele.closest('.col-md-4').remove();

        snackbar('Post Deleted Successfully','success');

    } catch (err) {
        snackbar(err.message, 'error');
    } finally {
        spinner.classList.add('d-none');
    }
}

postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);
fetchPosts();


// Show/Hide buttons next to password boxes
document.querySelectorAll('.toggle-password').forEach((button) => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);
        const isShowing = input.type === 'text';

        input.type = isShowing ? 'password' : 'text';
        button.textContent = isShowing ? 'Show' : 'Hide';
        button.setAttribute('aria-pressed', String(!isShowing));
    });
});
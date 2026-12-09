<script lang="ts">
	let { email, onSignOut, disabled = false }: {
		email: string;
		onSignOut: () => void;
		disabled?: boolean;
	} = $props();
</script>

<nav class="navbar navigation" aria-label="Navegación principal">
	<span class="navbar-brand mb-0">Product Manager</span>
	<div class="d-flex align-items-center flex-wrap gap-3">
		<span class="small user-email">{email}</span>
		<button class="btn btn-outline-secondary btn-sm" type="button" onclick={onSignOut} {disabled}>
			Cerrar sesión
		</button>
	</div>
</nav>

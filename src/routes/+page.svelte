<script lang="ts">
	import { goto } from '$app/navigation';
	import supabase from '../lib/supabase';

	let email = $state('');
	let password = $state('');
	let isSignUp = $state(false);
	let isLoading = $state(false);
	let message = $state('');
	let isError = $state(false);

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (isLoading) return;
		isLoading = true;
		message = '';
		isError = false;

		try {
			if (!email.trim() || password.length < 6) {
				throw new Error('Ingresa un correo y una contraseña de al menos 6 caracteres.');
			}

			if (isSignUp) {
				const { data, error } = await supabase.auth.signUp({
					email: email.trim(),
					password
				});
				if (error) throw error;
				if (data.session) {
					await goto('/products?registro=1');
				} else {
					message = 'Registro solicitado correctamente. Revisa tu correo para confirmar tu cuenta.';
					password = '';
				}
			} else {
				const { data, error } = await supabase.auth.signInWithPassword({
					email: email.trim(),
					password
				});
				if (error) throw error;
				if (!data.session) throw new Error('No se pudo iniciar sesión.');
				await goto('/products');
			}
		} catch (error) {
			isError = true;
			const detail = error instanceof Error ? error.message : '';
			if (detail === 'Invalid login credentials') {
				message = 'Correo o contraseña incorrectos.';
			} else if (detail === 'Email not confirmed') {
				message = 'Confirma tu correo antes de iniciar sesión.';
			} else if (detail === 'User already registered') {
				message = 'Este correo ya está registrado.';
			} else {
				message = 'No se pudo completar la solicitud. ' + detail;
			}
		} finally {
			isLoading = false;
		}
	}

	function toggleMode() {
		isSignUp = !isSignUp;
		message = '';
		password = '';
	}
</script>

<svelte:head>
	<title>Product Manager - {isSignUp ? 'Registro' : 'Iniciar sesión'}</title>
</svelte:head>

<main class="login-page">
	<section class="card login-card p-4 p-sm-5">
		<h1 class="page-title">Product Manager</h1>
		<h2 class="h5 text-center mt-4">{isSignUp ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
		<p class="intro">{isSignUp ? 'Completa tus datos para registrarte.' : 'Ingresa tus datos para continuar.'}</p>

		<form onsubmit={handleSubmit}>
			<div class="mb-3">
				<label class="form-label" for="email">Correo electrónico</label>
				<input class="form-control" id="email" type="email" placeholder="tu@correo.com"
					autocomplete="email" bind:value={email} required />
			</div>
			<div class="mb-3">
				<label class="form-label" for="password">Contraseña</label>
				<input class="form-control" id="password" type="password" placeholder="Mínimo 6 caracteres"
					autocomplete={isSignUp ? 'new-password' : 'current-password'}
					bind:value={password} minlength="6" required />
			</div>

			{#if message}
				<div class="alert py-2" class:alert-success={!isError} class:alert-danger={isError} role="status">
					{message}
				</div>
			{/if}
			<button class="btn button-primary w-100" type="submit" disabled={isLoading}>
				{isLoading ? 'Un momento…' : isSignUp ? 'Crear cuenta' : 'Iniciar sesión'}
			</button>
		</form>

		<p class="switch-mode">
			{isSignUp ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}
			<button type="button" class="btn btn-link p-0" onclick={toggleMode} disabled={isLoading}>
				{isSignUp ? 'Inicia sesión' : 'Regístrate'}
			</button>
		</p>
	</section>
</main>

<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import Navigation from '../../lib/components/Navigation.svelte';
	import supabase from '../../lib/supabase';

	let name = $state('');
	let description = $state('');
	let price = $state<number | undefined>(undefined);
	let stock = $state<number | undefined>(undefined);
	let category = $state('');
	let email = $state('');
	let authenticated = $state(false);
	let isLoading = $state(true);
	let isSaving = $state(false);
	let isSigningOut = $state(false);
	let message = $state('');
	let isError = $state(false);
	let sessionMessage = $state('');
	const categories = ['Tecnología', 'Alimentos', 'Ropa', 'Hogar', 'Otros'];

	onMount(() => {
		void loadSession();
		const { data } = supabase.auth.onAuthStateChange((event) => {
			if (event === 'SIGNED_OUT') {
				authenticated = false;
				void goto('/');
			}
		});
		return () => data.subscription.unsubscribe();
	});

	async function loadSession() {
		try {
			const { data, error } = await supabase.auth.getUser();
			if (error || !data.user) {
				await goto('/');
				return;
			}
			email = data.user.email ?? '';
			authenticated = true;
			sessionMessage = new URLSearchParams(window.location.search).has('registro')
				? 'Cuenta registrada y sesión iniciada correctamente.'
				: 'Sesión iniciada correctamente.';
		} catch (error) {
			isError = true;
			message = 'No se pudo verificar la sesión. Vuelve a iniciar sesión.';
		} finally {
			isLoading = false;
		}
	}

	async function saveProduct(event: SubmitEvent) {
		event.preventDefault();
		if (isSaving || isSigningOut || !authenticated) return;
		message = '';
		isError = false;
		sessionMessage = '';

		if (!name.trim() || !description.trim() || !categories.includes(category)) {
			message = 'Completa el nombre, la descripción y la categoría.';
			isError = true;
			return;
		}
		if (price === undefined || !Number.isFinite(price) || price <= 0) {
			message = 'El precio debe ser mayor que cero.';
			isError = true;
			return;
		}
		if (stock === undefined || !Number.isInteger(stock) || stock < 0 || stock > 2147483647) {
			message = 'El stock debe ser un número entero no negativo válido.';
			isError = true;
			return;
		}

		isSaving = true;
		try {
			const { data, error: authError } = await supabase.auth.getUser();
			if (authError || !data.user) {
				throw new Error('La sesión no es válida. Vuelve a iniciar sesión.');
			}

			const { error } = await supabase.from('products').insert({
				name: name.trim(),
				description: description.trim(),
				price,
				stock,
				category,
				user_id: data.user.id
			});
			if (error) throw error;

			name = '';
			description = '';
			price = undefined;
			stock = undefined;
			category = '';
			message = 'Producto registrado correctamente.';
		} catch (error) {
			isError = true;
			const detail = error instanceof Error ? error.message : '';
			message = 'No se pudo registrar el producto. ' + detail;
		} finally {
			isSaving = false;
		}
	}

	async function handleSignOut() {
		if (isSigningOut || isSaving) return;
		isSigningOut = true;
		try {
			const { error } = await supabase.auth.signOut();
			if (error) throw error;
			authenticated = false;
			await goto('/');
		} catch (error) {
			isError = true;
			message = 'No se pudo cerrar sesión. ' + (error instanceof Error ? error.message : '');
		} finally {
			isSigningOut = false;
		}
	}
</script>

<svelte:head>
	<title>Product Manager - Productos</title>
</svelte:head>

<main class="products-page container py-4">
	{#if isLoading}
		<p class="text-center text-light mt-5">Verificando sesión…</p>
	{:else if authenticated}
		<Navigation {email} onSignOut={handleSignOut} disabled={isSigningOut || isSaving} />
		<section class="card product-card mx-auto p-4 p-sm-5 mt-4">
			<h1 class="h3 mb-2">Registrar producto</h1>
			<p class="text-secondary mb-4">Completa los datos del producto.</p>
			{#if sessionMessage}
				<div class="alert alert-success py-2" role="status">{sessionMessage}</div>
			{/if}
			<form onsubmit={saveProduct}>
				<div class="mb-3">
					<label class="form-label" for="name">Nombre</label>
					<input class="form-control" id="name" type="text" bind:value={name} required />
				</div>
				<div class="mb-3">
					<label class="form-label" for="description">Descripción</label>
					<textarea class="form-control" id="description" rows="3" bind:value={description} required></textarea>
				</div>
				<div class="row">
					<div class="col-sm-6 mb-3">
						<label class="form-label" for="price">Precio ($)</label>
						<input class="form-control" id="price" type="number" step="any" min="0" bind:value={price} required />
					</div>
					<div class="col-sm-6 mb-3">
						<label class="form-label" for="stock">Stock</label>
						<input class="form-control" id="stock" type="number" min="0" max="2147483647" step="1" bind:value={stock} required />
					</div>
				</div>
				<div class="mb-4">
					<label class="form-label" for="category">Categoría</label>
					<select class="form-select" id="category" bind:value={category} required>
						<option value="" disabled>Selecciona una categoría</option>
						{#each categories as item}
							<option value={item}>{item}</option>
						{/each}
					</select>
				</div>
				{#if message}
					<div class="alert py-2" class:alert-success={!isError} class:alert-danger={isError} role="status">{message}</div>
				{/if}
				<button class="btn button-primary w-100" type="submit" disabled={isSaving || isSigningOut}>
					{isSaving ? 'Guardando…' : 'Registrar producto'}
				</button>
			</form>
		</section>
	{:else}
		<section class="card product-card mx-auto p-4 mt-4">
			<p>{message || 'Debes iniciar sesión para registrar productos.'}</p>
			<a href="/" class="btn button-primary">Iniciar sesión</a>
		</section>
	{/if}
</main>

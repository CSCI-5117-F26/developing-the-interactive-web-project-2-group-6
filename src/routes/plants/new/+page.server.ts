import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { Plant } from '#lib/server/models/plant';
import { requireLogin } from '#lib/auth';


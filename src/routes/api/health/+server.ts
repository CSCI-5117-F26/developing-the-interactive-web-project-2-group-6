import { connectDB } from '#lib/server/db.ts';

export async function GET() {
	try {
		await connectDB();
		return Response.json({ status: 'ok', db: 'connected' });
	} catch (err) {
		console.error('DB connection error: ', err);
		return Response.json({ status: 'error', db: 'disconnected' }, { status: 500 });
	}
}

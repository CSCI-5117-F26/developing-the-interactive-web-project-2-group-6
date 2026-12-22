import type { PageServerLoad } from './$types';
import { requireLogin } from '#lib/auth.ts';
import { Plant } from '#lib/server/models/plant.ts';
import { CareLog } from '#lib/server/models/careLog.ts';

export const load: PageServerLoad = async () => {
	const user = requireLogin();

	const start = new Date();
	start.setHours(0, 0, 0, 0);

	const nextStart = new Date(start);
	nextStart.setDate(nextStart.getDate() + 1);

	const [plants, todayLogs] = await Promise.all([
		Plant.find({ userId: user.id })
			.sort({ 'wateringSchedule.nextWateringAt': 1 })
			.lean(),

		CareLog.find({
			userId: user.id,
			completedAt: { $gte: start, $lt: nextStart },
			actionType: { $in: ['watered', 'skipped'] }
		})
			.select('plantId actionType')
			.lean()
	]);

	const duePlantIds = new Set(
		plants
			.filter((plant) => {
				const nextWatering = plant.wateringSchedule?.nextWateringAt;
				return nextWatering && nextWatering < nextStart;
			})
			.map((plant) => plant._id.toString())
	);

	const taskIds = new Set(duePlantIds);
	const wateredPlantIds = new Set<string>();

	for (const log of todayLogs) {
		const plantId = log.plantId.toString();

		taskIds.add(plantId);

		if (log.actionType === 'watered') {
			wateredPlantIds.add(plantId);
		}
	}

	return {
		remainingCount: duePlantIds.size,
		completedCount: wateredPlantIds.size,
		totalTasks: taskIds.size,
		totalPlants: plants.length,

		plants: plants.slice(0, 4).map((plant) => ({
			id: plant._id.toString(),
			name: plant.name,
			species: plant.species ?? '',
			location: plant.location ?? '',
			imageUrl: plant.imageUrl ?? '',
			needsWater: duePlantIds.has(plant._id.toString())
		}))
	};
};
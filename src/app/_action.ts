"use server";

import { parseWithZod } from "@conform-to/zod/v4";
import { ORPCError } from "@orpc/client";
import { revalidatePath } from "next/cache";
import z from "zod";
import { createMicropost } from "@/lib/router";

const schema = z.object({ content: z.string(), image: z.instanceof(File) });
export const createMicropostAction = async (
	_state: unknown,
	formData: FormData,
) => {
	const submission = parseWithZod(formData, {
		schema,
	});
	if (submission.status !== "success") {
		return submission.reply();
	}
	console.log(submission.value);
	try {
		await createMicropost(submission.value);
		revalidatePath("/");
		return submission.reply({ resetForm: true });
	} catch (error) {
		const formErrors =
			error instanceof ORPCError ? [error.message] : [`${error}`];
		return submission.reply({ formErrors });
	}
};



"use client"

import AddEdit from "../componentAddEdit";
import { Suspense } from "react";

const OrganizationsAdd = () => {

	return(
		<Suspense fallback={<div>Загрузка...</div>}>
			<AddEdit />
		</Suspense>
	)
}

export default OrganizationsAdd;
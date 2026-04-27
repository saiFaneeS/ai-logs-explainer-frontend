import { DataTable } from "@/components/data-table"
import { SiteHeader } from "@/components/site-header"
import data from "./data.json"

const anomalies = () => {
  return (
    <>
      <SiteHeader header={"All Anomalies"} />
      <div className="flex flex-col gap-4 p-4 py-4 md:gap-6 md:py-6">
        {/* <DataTable initialData={data} /> */}
      </div>
    </>
  )
}

export default anomalies

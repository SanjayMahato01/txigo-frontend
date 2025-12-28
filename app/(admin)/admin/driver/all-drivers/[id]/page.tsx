import DocumentsUpdateSection from "@/components/driver/DocumentUpdateAdmin";
import EditDriverProfile from "@/components/driver/EditDriverProfile";
import EditDriverStatus from "@/components/driver/EditDriverStatus";
import FleetEditSection from "@/components/driver/EditFleetAdmin";

const SingleDriver = async ({ params } : {params:{id : string}}) => {
  const { id } = await params; // Get the ID from URL

  return (
    <>
      <EditDriverProfile id={id}/>
      <FleetEditSection id={id} />
      <DocumentsUpdateSection id={id}/>
      <EditDriverStatus id={id}/>
    </>
  );
}

export default SingleDriver;
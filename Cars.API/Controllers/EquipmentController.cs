using Cars.Application.Cars;
using Cars.Application.EquipmentItems;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

[Authorize]
public class EquipmentController : BaseApiController
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<EquipmentDto>>> GetEquipment(CancellationToken cancellationToken)
    {
        return await Sender.Send(new GetEquipmentList.Query(), cancellationToken);
    }
}

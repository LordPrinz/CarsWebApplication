using Cars.Application.Cars;
using Cars.Application.EquipmentItems;
using Cars.Application.Images;
using Cars.Domain;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

[Authorize]
public class CarsController : BaseApiController
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<CarDto>>> GetCars(CancellationToken cancellationToken)
    {
        return await Sender.Send(new GetCarList.Query(), cancellationToken);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CarDto>> GetCar(Guid id, CancellationToken cancellationToken)
    {
        return await Sender.Send(new Details.Query { Id = id }, cancellationToken);
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<CarDto>> CreateCar(CarRequest car, CancellationToken cancellationToken)
    {
        var created = await Sender.Send(new Create.Command { Car = car }, cancellationToken);

        return CreatedAtAction(nameof(GetCar), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCar(Guid id, CarRequest car, CancellationToken cancellationToken)
    {
        await Sender.Send(new Edit.Command { Id = id, Car = car }, cancellationToken);

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteCar(Guid id, CancellationToken cancellationToken)
    {
        await Sender.Send(new Delete.Command { Id = id }, cancellationToken);

        return NoContent();
    }

    [HttpPut("{id:guid}/equipment")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SetEquipment(
        Guid id, SetEquipmentRequest request, CancellationToken cancellationToken)
    {
        await Sender.Send(
            new SetCarEquipment.Command { CarId = id, EquipmentIds = request.EquipmentIds },
            cancellationToken);

        return NoContent();
    }

    [HttpPost("{id:guid}/images")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(UploadImage.MaxSizeBytes + 1024 * 1024)]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<CarImageDto>> UploadCarImage(
        Guid id, IFormFile? file, CancellationToken cancellationToken)
    {
        if (file is null)
            return ValidationProblem(new ValidationProblemDetails(
                new Dictionary<string, string[]> { ["file"] = ["File is required (form field 'file')."] }));

        await using var stream = file.OpenReadStream();
        var image = await Sender.Send(new UploadImage.Command
        {
            CarId = id,
            FileName = file.FileName,
            ContentType = file.ContentType,
            Length = file.Length,
            Content = stream
        }, cancellationToken);

        return Created(image.Url, image);
    }

    [HttpDelete("{id:guid}/images/{imageId:guid}")]
    [Authorize(Roles = Roles.Admin)]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteCarImage(Guid id, Guid imageId, CancellationToken cancellationToken)
    {
        await Sender.Send(new DeleteImage.Command { CarId = id, ImageId = imageId }, cancellationToken);

        return NoContent();
    }
}

public record SetEquipmentRequest(List<int> EquipmentIds);

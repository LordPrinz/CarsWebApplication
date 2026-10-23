using Cars.Application.Cars;
using Cars.Domain;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Controllers;

public class CarsController : BaseApiController
{
    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<Car>>> GetCars(CancellationToken cancellationToken)
    {
        return await Sender.Send(new GetCarList.Query(), cancellationToken);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<Car>> GetCar(Guid id, CancellationToken cancellationToken)
    {
        return await Sender.Send(new Details.Query { Id = id }, cancellationToken);
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<Car>> CreateCar(Car car, CancellationToken cancellationToken)
    {
        var created = await Sender.Send(new Create.Command { Car = car }, cancellationToken);

        return CreatedAtAction(nameof(GetCar), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateCar(Guid id, Car car, CancellationToken cancellationToken)
    {
        await Sender.Send(new Edit.Command { Id = id, Car = car }, cancellationToken);

        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteCar(Guid id, CancellationToken cancellationToken)
    {
        await Sender.Send(new Delete.Command { Id = id }, cancellationToken);

        return NoContent();
    }
}
